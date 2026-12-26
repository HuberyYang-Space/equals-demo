import { expect, test } from '@playwright/test'

test('首次访问矩阵后断网重开，全站未访问的页面和分享仍可用', async ({ page, context }) => {
  await page.goto('/')
  await expect(page.locator('.cell')).toHaveCount(256)
  await expect
    .poll(() => page.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())?.active))
    .toBe(true)
  await page.close()
  await context.setOffline(true)
  const offline = await context.newPage()
  await offline.goto('/')
  await expect(offline.locator('.cell')).toHaveCount(256)
  await offline.getByText('在实验中打开').click()
  await offline.locator('.operand.a .operandHead button').click()
  await offline.locator('#raw7').fill('1n')
  await offline.keyboard.press('Enter')
  await expect(offline.locator('.formula')).toContainText('1n')
  await offline.getByText('全部案例').click()
  await expect(offline.locator('.example')).toHaveCount(22)
  await offline.getByText('空数组与逻辑非', { exact: true }).click()
  await expect(offline.locator('.flow7 li')).toHaveCount(4)
  await offline.getByLabel('分享结果').click()
  await expect(offline.getByRole('button', { name: '复制链接' })).toBeVisible()
  await offline.close()
})
test('核对安装身份、作者、社交预览与工作室入口', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/JS 判等/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    'https://jsequals.huberyyang.site/social.png',
  )
  await expect(page.locator('meta[name="author"]')).toHaveAttribute('content', 'Hubery Yang')
  await page.getByLabel('工作室站点').click()
  await expect(page.locator('.siteLink')).toHaveCount(6)
  expect(
    await page.locator('.siteLink').evaluateAll(items => items.map(i => new URL(i.getAttribute('href')!).hostname)),
  ).toEqual(['vue3', 'blog', 'forest', 'flex', 'music', 'bookshelf'].map(s => `${s}.huberyyang.site`))
  await expect
    .poll(() =>
      page
        .locator('.siteLink img')
        .evaluateAll(items => items.every(i => (i as HTMLImageElement).naturalWidth > 0)),
    )
    .toBe(true)
  const session = await page.context().newCDPSession(page)
  const { parsed, errors } = await session.send('Page.getAppManifest')
  expect(errors.filter(e => e.critical)).toEqual([])
  expect(parsed?.scope).toBe(new URL('/', page.url()).href)
})

test('已打开的窗口失去旧版静态资源后，仍能首次进入实验和案例', async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: 'block' })
  try {
    const page = await context.newPage()
    await page.goto('/')
    await page.locator('.cell.selected').waitFor()
    await context.setOffline(true)
    await page.getByText('在实验中打开').click()
    await page.getByText('全部案例').click()
    await expect(page.locator('.example')).toHaveCount(22)
  }
  finally {
    await context.close()
  }
})
