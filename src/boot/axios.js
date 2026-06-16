import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

export default ({ app }) => {
  app.config.globalProperties.$api = api
}

export { api }
