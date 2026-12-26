import { expect, test } from '@playwright/test'

test.use({ serviceWorkers: 'block' })

test('首次跟随系统，手动切换的主题可在刷新后恢复', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).toHaveClass(/dark/)
  await page.getByRole('button', { name: '切换主题' }).click()
  await expect(html).not.toHaveClass(/dark/)
  // 暂停应用接管，单独核对首屏脚本是否读到相同偏好。
  await page.route('**/assets/*.js', route => route.abort())
  await page.reload()
  await expect(page.locator('#app')).toBeEmpty()
  await expect(html).not.toHaveClass(/dark/)
  await page.unroute('**/assets/*.js')
  await page.reload()
  await expect(page.getByRole('button', { name: '切换主题' })).toBeVisible()
  await expect(html).not.toHaveClass(/dark/)
})

test('逐格验证综合及四规则，选格在切换后保持', async ({ page }) => {
  await page.goto('/')
  const samples = [true, false, 0, -0, 1, Number.NaN, '', '0', '1', 'false', null, undefined, 0n, [], [1], {}]
  for (const [mode, title] of ['综合判等', '==', '===', 'Object.is()', 'SameValueZero'].entries()) {
    await page.locator('.tabs').getByText(title, { exact: true }).click()
    const actual = await page.locator('.cell .mark').evaluateAll(nodes => nodes.map(n => n.classList[1]))
    expect(actual).toEqual(
      samples.flatMap(b =>
        samples.map((a) => {
          // eslint-disable-next-line eqeqeq
          const loose = a == b
          const pass = [loose, loose, a === b, Object.is(a, b), [a].includes(b)][mode]
          return (mode === 0 || mode === 2) && a === b ? 'strict' : pass ? 'loose' : 'none'
        }),
      ),
    )
    await expect(page.locator('.cell.selected')).toHaveAttribute('data-x', '13')
    await expect(page.locator('.cell.selected')).toHaveAttribute('data-y', '1')
  }
  const cell = page.locator('.cell.selected')
  await cell.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(cell).toHaveAttribute('data-x', '12')
  await page.keyboard.press('Escape')
  await expect(cell).toHaveCount(0)
  await page.locator('.cell').nth(3).hover()
  await expect(page.locator('.col.lit')).toHaveText('-0')
  await page.locator('.cell').nth(3).click()
  await page.locator('#expand').click()
  await expect(page.locator('body')).toHaveClass(/solo/)
  await page.locator('.matrix').evaluate(async (el) => {
    await Promise.all(el.getAnimations().map(animation => animation.finished))
  })
  const box = await cell.boundingBox()
  expect(box?.width).toEqual(box?.height)
  await page.keyboard.press('Escape')
  await expect(page.locator('body')).not.toHaveClass(/solo/)
  await page.locator('#sampleButton').click()
  await page.locator('.choices button').last().click()
  await page.getByText('应用 17 项').click()
  await page.reload()
  await expect(page.locator('.cell')).toHaveCount(289)
  await expect(page.locator('.tabs .on')).toHaveText('SameValueZero')
  await page.locator('#sampleButton').click()
  await page.getByText('恢复默认').click()
  await page.getByText('应用 16 项').click()
  await expect(page.locator('.cell')).toHaveCount(256)
})
test.describe('触屏', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true })
  test('全盘选格、微调、解析与放大', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('.cell').last()).toBeInViewport({ ratio: 0.99 })
    await page.locator('.cell').nth(18).tap()
    await page.locator('.pad.x .nudge button').last().tap()
    await expect(page.locator('.compareLine code')).toHaveText('-0 == false')
    await page.getByRole('button', { name: '查看解析' }).tap()
    await expect(page.locator('dialog .flow7 li')).toHaveCount(2)
    await page.keyboard.press('Escape')
    await expect(page.locator('.answer button')).toBeFocused()
    await page.locator('#zoom').tap()
    await expect(page.locator('.cell.selected')).toHaveCSS('width', '48px')
  })
})

test('触摸拖过多格后锁定落点，解析选规则同步到矩阵', async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  await page.goto('/')
  const cdp = await page.context().newCDPSession(page)
  async function drag(type: 'touchStart' | 'touchMove' | 'touchEnd', index: number) {
    const box = (await page.locator('.cell').nth(index).boundingBox())!
    await cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
    })
  }
  await drag('touchStart', 3)
  await drag('touchMove', 55)
  await drag('touchMove', 85)
  await expect(page.locator('#lens')).toContainText('NaN')
  await drag('touchEnd', 85)
  await expect(page.locator('.compareLine')).toContainText('NaN == NaN')
  await page.locator('.answer button').tap()
  await page.locator('.rules7 button').last().tap()
  await expect(page.locator('.fact7')).toContainText('true')
  await page.keyboard.press('Escape')
  await expect(page.locator('#pickMode')).toContainText('SameValueZero')
  await page.close()
})
test('切换全屏每一帧的格子等宽高，连续开合后回到原位', async ({ page }) => {
  await page.goto('/')
  await page.locator('.cell.selected').waitFor()
  const frames = await page.evaluate(async () => {
    const cell = document.querySelector('.cell.selected')!
    const grid = cell.closest('.matrix')!
    const toggle = document.querySelector<HTMLButtonElement>('#expand')!
    const initial = cell.getBoundingClientRect()
    const boxes = []
    for (let n = 0; n < 2; n++) {
      toggle.click()
      // 首帧可能延迟，逐帧采样到矩阵实际结束变换，避免把中间帧当作落点。
      do {
        await new Promise(requestAnimationFrame)
        const { width, height, x, y } = cell.getBoundingClientRect()
        boxes.push({ width, height, x, y })
      } while (grid.getAnimations().length > 0)
    }
    return { boxes, initial: { x: initial.x, y: initial.y } }
  })
  expect(frames.boxes.length).toBeGreaterThan(6)
  for (const f of frames.boxes) {
    expect(Math.abs(f.width - f.height)).toBeLessThan(0.1)
    expect(f.x).toBeGreaterThan(0)
    expect(f.y).toBeGreaterThan(0)
  }
  expect(frames.boxes.at(-1)).toMatchObject({ ...frames.initial, width: 37, height: 37 })
})
test('带入实验再返回仍选中原比较，仅会话内保留', async ({ page }) => {
  await page.goto('/')
  await page.locator('.cell').nth(85).click()
  await page.locator('.tabs').getByText('Object.is()', { exact: true }).click()
  await page.getByText('在实验中打开').click()
  await page.getByText('返回矩阵').click()
  await expect(page.locator('.formula')).toHaveText('Object.is(NaN, NaN)', { timeout: 1200 })
  await page.reload()
  await expect(page.locator('.formula')).toHaveText('Object.is([], false)')
})
test('平板全屏查看解析可见并转移焦点', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.goto('/')
  await page.locator('#expand').click()
  await page.locator('.focusBar button').click()
  await expect(page.locator('.detail')).toBeInViewport({ timeout: 1200 })
  await expect(page.locator('.detail :focus')).toHaveCount(1, { timeout: 1200 })
})
test('模拟刘海横屏保留两侧与底部安全区', async ({ page, context }) => {
  await page.setViewportSize({ width: 844, height: 390 })
  const session = await context.newCDPSession(page)
  await session.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 0, left: 47, right: 47, bottom: 21 } })
  await page.goto('/')
  await page.locator('.cell.selected').waitFor()
  for (const selector of ['.brand', '.siteLaunch', '.matrix', '.answer']) {
    const rect = (await page.locator(selector).boundingBox())!
    expect(rect.x, selector).toBeGreaterThanOrEqual(47)
    expect(rect.x + rect.width, selector).toBeLessThanOrEqual(797)
    expect(rect.y + rect.height, selector).toBeLessThanOrEqual(369)
  }
})
