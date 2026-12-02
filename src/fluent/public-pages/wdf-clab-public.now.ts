import { Record } from '@servicenow/sdk/core'

// Public Pages record: makes the clab guide page x_snc_forecast_v_0_wdf_clab.do open without login.
Record({
    $id: Now.ID['61301ebaecc7b3d50e03cecf38afbcee'],
    table: 'sys_public',
    data: {
        page: 'x_snc_forecast_v_0_wdf_clab',
        active: true,
    },
})
