import axios from 'axios'
import { clientConfig } from './config'



const axiosInstance = axios.create({
  baseURL: clientConfig.apiBase,
  withCredentials: true,
})

export default axiosInstance
