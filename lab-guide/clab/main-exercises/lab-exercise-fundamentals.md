---
icon: atom
---

# Lab Dependencies

[Take me back to main page](../)

### Before you start: install the lab update set

The lab objects come as one update set. Install it in your demo or sub-prod instance before your exercise, or the exercises will fail.

**Download [forecast-variance-clab-update-set-1.0.0.xml](https://github.com/leojacinto/WorkflowDataFabric-TypeE/releases/download/clab-update-set-1.0.0/forecast-variance-clab-update-set-1.0.0.xml)** (about 84 MB, hosted on GitHub).

1. Download the file from the link above.
2. Go to **All** > **System Update Sets** > **Retrieved Update Sets**.
3. Choose **Import Update Set from XML** and upload the file.
4. Open the retrieved set and click **Preview Update Set**. If the preview lists problems, accept them (open each problem list and choose **Accept remote update**).
5. Click **Commit Update Set**.

### App versions

The lab was tested on a lab.service-now.com instance with these app versions. Check yours in **All** > type **sys_store_app.list** and search the app name (the **Version** column).

| App | Version |
|---|---|
| Build Agent (sn_build_agent) | 2.7.2 |
| ServiceNow IDE (sn_glider) | 5.1.1 |
| ServiceNow Otto AI Agents (sn_aia) | 9.1.6 |
| Generative AI Controller (sn_generative_ai) | 15.1.2 |
| Platform AI Agents and Skills (sn_uxc_gen_ai) | 14.1.5 |
| AI Skill Kit (sn_skill_builder) | 10.1.2 |
| AI Admin Hub (sn_nowassist_admin) | 10.4.5 |
| Model Context Protocol Client (sn_mcp_client) | 2.4.5 |
| Model Context Protocol Server (sn_mcp_server) | 1.9.1 |
| Universal MCP Client (sn_wdf_mcp_client) | 1.1.3 |
| Zero Copy Connector Hub (sn_data_fabric) | 4.0.4 |
| Zero Copy Connector for ERP (sn_erp_integration) | 10.7.1 |
| Document Intelligence (sn_docintel) | 8.0.9 |
| ServiceNow AI Lens (sn_ai_lens) | 8.2.0 |
| Flow Designer - Designer (sn_flow_designer) | 29.5.2 |
| Flow Designer GenAI (sn_fd_genai) | 30.1.4 |

## Next step

Let us continue building the data foundations for the use case. Next up is creation of the Data Fabric tables which will be used by AI Agents. Let us work on AI Agents' ability to use REST API connectivity by proceeding with the [Integration Hub configuration](https://servicenow-lf.gitbook.io/the-workflow-data-fabric-loom/main-exercises/lab-exercise-integration-hub).

[Take me back to main page](../)
