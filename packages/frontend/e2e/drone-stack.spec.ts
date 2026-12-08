import {test,expect} from '@playwright/test';
// Real browser acceptance. Run with an authorized test user and real backend.
// No token is committed to the repository. This test is intentionally skipped without credentials.
const token=process.env.TULA_TEST_JWT;
test('DroneStack compact canvas and real backend simulation',async({page})=>{
  test.skip(!token,'Set TULA_TEST_JWT for actual deployment acceptance');
  await page.addInitScript(value=>localStorage.setItem('tula_jwt_token',value),token!);
  await page.goto('/drone-stack');
  await expect(page.getByRole('heading',{name:/DroneStack/})).toBeVisible();
  for(const n of [3,6,9,15]){
    await page.getByRole('button',{name:String(n),exact:true}).click();
    await expect(page.locator('.react-flow__node')).toHaveCount(5);
    await expect(page.locator('.react-flow__edge')).toHaveCount(6);
    await expect(page.getByText(new RegExp(`${n} индивидуальных агентов`))).toBeVisible();
  }
  await page.getByRole('button',{name:'M2: 2 поз.',exact:true}).click();
  await page.getByLabel('Траекторий',{exact:true}).fill('10');
  await page.getByRole('button',{name:'Симуляция',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Результат: ESTIMATE'})).toBeVisible({timeout:150000});
  await expect(page.getByText('Индивидуальная аналитика (6)',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Траектория',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Результат: TRACE'})).toBeVisible({timeout:150000});
  await expect(page.getByText('Такт 0 / 200',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Экспорт PRISM',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Результат: EXPORTED'})).toBeVisible({timeout:150000});
  await expect(page.getByRole('button',{name:'Скачать .pm'})).toBeVisible();
});
