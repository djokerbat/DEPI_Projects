import axios from 'axios';

// Public, key-free API by the U.S. Office of Disease Prevention and Health Promotion.
export const healthApi = axios.create({
  baseURL: 'https://odphp.health.gov/myhealthfinder/api/v4',
  timeout: 8000,
});
