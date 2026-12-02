---
icon: atom
---

# Lab Dependencies

[Take me back to main page](../)

This contains critical steps to prepare your Demo Hub Instance.

### Before you start: install the lab update set

The lab objects come as one update set. Install it in your demo or sub-prod instance before your exercise, or the exercises will fail.

**Download [Forecast_Variance_DemoHub_Update_Set.xml](https://github.com/leojacinto/WorkflowDataFabric-TypeE/releases/download/demohub-update-set-2026-11-26/Forecast_Variance_DemoHub_Update_Set.xml)** (about 98 MB, hosted on GitHub).

1. Download the file from the link above.
2. Go to **All** > **System Update Sets** > **Retrieved Update Sets**.
3. Choose **Import Update Set from XML** and upload the file.
4. Open the retrieved set and click **Preview Update Set**. A few warnings are expected (the Zero Copy catalog and the XCC data source are created later in the lab). Accept every problem: open each problem list and choose **Accept remote update**.
5. Click **Commit Update Set**.
6. Repeat steps 1 to 5 for the two ERP files, in this order: first [Forecast_Variance_ERP_SAP_Cost_Center_Schema_Update_Set.xml](https://github.com/leojacinto/WorkflowDataFabric-TypeE/releases/download/demohub-update-set-2026-11-26/Forecast_Variance_ERP_SAP_Cost_Center_Schema_Update_Set.xml), then [Forecast_Variance_ERP_SAP_Cost_Center_Rows_Update_Set.xml](https://github.com/leojacinto/WorkflowDataFabric-TypeE/releases/download/demohub-update-set-2026-11-26/Forecast_Variance_ERP_SAP_Cost_Center_Rows_Update_Set.xml). They add the **SAP Cost Center** extraction table that the Zero Copy for ERP exercise uses.

### Minimum versions

The lab was tested on instances with these app versions or newer. Check yours in **All** > **Application Manager**: search the app name and read the **Version** column. Search by the plugin name or scope in the table below, because the app name alone is not enough: Build Agent, for example, comes as three plugins (Build Agent (Trial), Build Agent Premium and Build Agent Glide Tools), and the minimum version below is for Build Agent (Trial). On an older Build Agent the Integration Hub prompts stop with an error about the build, so check Build Agent and Studio first.

| App | Plugin name in Application Manager (scope) | Minimum version |
|---|---|---|
| Build Agent | Build Agent (Trial) (`sn_build_agent`) | 2.6.11 |
| ServiceNow Studio | ServiceNow IDE (`sn_glider`) | 5.0.2 |
| AI Agents | ServiceNow Otto AI Agents (`sn_aia`) | 9.0.11 |
| Generative AI Controller | Generative AI Controller (`sn_generative_ai`) | 15.0.3 |
| Generative AI platform | ServiceNow Otto for Platform (`sn_genai_platform`) | 13.0.1 |
| Skill Builder | AI Skill Kit (`sn_skill_builder`) | 10.0.5 |
| Now Assist Admin | AI Admin Hub (`sn_nowassist_admin`) | 10.3.4 |
| Model Context Protocol Client | Model Context Protocol Client (`sn_mcp_client`) | 2.4.4 |
| Model Context Protocol Server | Model Context Protocol Server (`sn_mcp_server`) | 1.8.0 |
| Universal MCP Client | Universal MCP Client (`sn_wdf_mcp_client`) | 1.0.2 |
| Zero Copy Connector Hub | Zero Copy Connector Hub (`sn_data_fabric`) | 4.0.4 |
| Zero Copy Connector for ERP | Zero Copy Connector for ERP (`sn_erp_integration`) | 10.7.1 |
| Document Intelligence | Document Intelligence (`sn_docintel`) | 8.0.9 |
| ServiceNow AI Lens | ServiceNow AI Lens (`sn_ai_lens`) | 8.1.1 |
| Flow Designer | Flow Designer - Designer (`sn_flow_designer`) | 29.5.2 |

**SDK prerequisite.** Build Agent installs what it builds with the ServiceNow SDK that ships inside the Build Agent app, so there is nothing to install on your computer: the Build Agent and ServiceNow Studio minimum versions in the table above are the SDK requirement. If a Build Agent step ends with "Failed to upload XML files" or "invalid scope" (for example a `sys_element_mapping` file), your instance is older than the Build Agent you run. Check the versions in **All** > **Application Manager**, upgrade Build Agent and ServiceNow Studio to at least the table values (and the other apps if they are older), then start a new Build Agent conversation and send the prompt again.

## Next step

Let us continue building the data foundations for the use case. Next up is creation of the Data Fabric tables which will be used by AI Agents. Let us work on AI Agents' ability to use REST API connectivity by proceeding with the [Integration Hub configuration](https://servicenow-lf.gitbook.io/the-workflow-data-fabric-loom/main-exercises/lab-exercise-integration-hub).

[Take me back to main page](../)
