import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"

const config = await loadQuartzConfig()
config.configuration.theme.typography.header = {
  name: "Source Sans Pro",
  weights: [200, 300, 400, 600, 700],
}
export default config
export const layout = await loadQuartzLayout()
