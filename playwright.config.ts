import {existsSync} from 'node:fs'
import {defineConfig} from '@playwright/test'
export default defineConfig({
 testDir:'./tests/e2e', workers:1,timeout:120000,expect:{timeout:18000},retries:0,
 reporter:'list',
 use:{baseURL:'http://localhost:3100',actionTimeout:22000,channel:process.env.PW_CHANNEL||(existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?'chrome':undefined),trace:'off',screenshot:'off'},
 webServer:{command:'node scripts/browser-server.mjs',url:'http://localhost:3100',timeout:180000,reuseExistingServer:false}
})
