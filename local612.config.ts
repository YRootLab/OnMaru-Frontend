import { defineConfig } from '@playwright/test';
export default defineConfig({testDir:'./e2e', timeout:120000,expect:{timeout:30000},use:{baseURL:'http://localhost:3612',channel:'chrome',locale:'ko-KR',reducedMotion:'reduce'}})
