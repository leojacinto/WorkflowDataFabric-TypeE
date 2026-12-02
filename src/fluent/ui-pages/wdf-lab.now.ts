import '@servicenow/sdk/global'
import { UiPage } from '@servicenow/sdk/core'
import page from '../../client/index.html'

// The WDF Lab guide page x_snc_forecast_v_0_wdf_lab.do. Its record id is kept by src/fluent/generated/keys.ts (endpoint key).
export const wdf_lab = UiPage({
    $id: Now.ID['ui-page-wdf-lab'],
    category: 'general',
    endpoint: 'x_snc_forecast_v_0_wdf_lab.do',
    description: 'WDF Lab guide',
    html: page,
    direct: true,
})
