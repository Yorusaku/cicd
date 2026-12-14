import { expect, test } from '@playwright/test'

test('首页渲染并可交互', async ({ page }) => {
  await page.goto('./')

  await expect(page.getByRole('heading', { name: 'Monorepo MVP' })).toBeVisible()
  await expect(page.getByText('点击次数：0')).toBeVisible()

  await page.getByRole('button', { name: '点我' }).click()

  await expect(page.getByText('点击次数：1')).toBeVisible()
})
