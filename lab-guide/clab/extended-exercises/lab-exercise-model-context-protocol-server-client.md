---
icon: mcp
---

# Lab Exercise: Model Context Protocol Server/Client

## Where we are in this workshop

<figure><picture><source srcset="../.gitbook/assets/dataflow_outcome_agent_flow_mcp_dark.png" media="(prefers-color-scheme: dark)"><img src="../.gitbook/assets/dataflow_outcome_agent_flow_mcp.png" alt="MCP focus: External DB to External MCP Server"></picture><figcaption></figcaption></figure>

> **Legend:** 🟤 Data | 🟣 Workflow Data Fabric | 🔵 External Systems | ↓ Takes data from

## Lab Exercise: Model Context Protocol Server/Client

[Take me back to main page](../)

This lab will walk you through the configuration and usage of MCP ([Model Context Protocol](https://modelcontextprotocol.io/docs/getting-started/intro)) capabilities to interact with ServiceNow either as a client or as a server, allowing end users to interact with the platform as they see fit. For simplicity, this lab will cover ServiceNow acting as an MCP Client. More details on MCP Server scenarios will be added soon.

<figure><img src="../.gitbook/assets/sc_slide_mcp_overview.png" alt=""><figcaption></figcaption></figure>

<figure><img src="../.gitbook/assets/sc_slide_mcp_demo_preview.png" alt=""><figcaption></figcaption></figure>

Specifically, this provides the steps needed to connect ServiceNow to an MCP Server tool configured in Neon.

This exercise does not cover the creation of the MCP Service from Neon as that requires administrator rights and CDW expertise which may not be widely available to various personas.

### Lab Sections and Objectives

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-model-context-protocol-server-client.md#data-flow">1</a></td><td>Facilitator</td><td><strong>Context Setting:</strong> Review the data flow diagram showing how ServiceNow provides MCP client and server capabilities to interact with external systems.</td></tr></tbody></table>

**MCP Client Configuration**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-model-context-protocol-server-client.md#hands-on-configure-mcp-client">2</a></td><td>Student</td><td><strong>Configure MCP Client:</strong> Navigate to AI Agent Studio Settings. Add a new MCP Server entry for Neon with API Key authentication.</td></tr></tbody></table>

**AI Agent Configuration**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-model-context-protocol-server-client.md#hands-on-configure-new-ai-agent-for-mcp-scenario">3</a></td><td>Student</td><td><strong>Configure new AI Agent:</strong> Duplicate your Forecast Variance agent (with your initials). Rename it to Forecast Variance Neon MCP Lab.</td></tr><tr><td><a href="lab-exercise-model-context-protocol-server-client.md#hands-on-configure-mcp-step-and-tool">4</a></td><td>Student</td><td><strong>Configure MCP Step and Tool:</strong> Add MCP instructions to the agent specialty. Add the variance-baseline-search MCP server tool from Neon. Configure tool name, description, and execution mode.</td></tr><tr><td><a href="lab-exercise-model-context-protocol-server-client.md#walkthrough-complete-ai-agent-configuration">5</a></td><td>Student</td><td><strong>Complete AI Agent Configuration:</strong> Accept default security controls. Configure channels and status. Save and test.</td></tr></tbody></table>

**AI Agent Testing**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-model-context-protocol-server-client.md#hands-on-test-and-review-custom-ai-agent">6</a></td><td>Student</td><td><strong>Test AI Agent:</strong> Enter test prompt to process an expense event. Verify the MCP tool returns matching cost center data from Neon.</td></tr></tbody></table>

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-model-context-protocol-server-client.md#conclusion">7</a></td><td>Facilitator</td><td><strong>Conclusion:</strong> Walk through how MCP allows ServiceNow to connect to external systems using LLM-powered integrations as an alternative to traditional APIs.</td></tr></tbody></table>

### Data flow

The data flow below shows how ServiceNow provides MCP client and server capabilities.

```mermaid
graph LR
    subgraph "User Interaction Layer"
        Employee((Employee/<br/>Finance Manager))
        ClaudeDesktop[Claude Desktop<br/>+ MCP]
    end

    subgraph "External Systems"
        CDW[(Cloud Data<br/>Warehouse)]
    end

    subgraph "ServiceNow AI Platform"
        subgraph "ServiceNow Native Tables"
            FinCase[(Finance Case<br/>Table)]
            FinVar[(Financial Variance<br/>Table)]
        end

        subgraph AI[AI & Automation]
            Agent1[Agent: Forecast<br/>Variance Neon<br/>MCP Lab]
            MCPS[MCP Server]
            MCPC[MCP Client]
        end
    end

    %% MCP Server Connection
    FinVar -->|Query Data| MCPS
    FinCase -->|Query Data| MCPS
    MCPS <-->|API Communication| ClaudeDesktop

    %% MCP Client Connection
    Agent1 -->|Query Data| MCPC
    MCPC -->|Query Data| CDW

    %% User Interaction Connections
    Employee -->|Analytics| ClaudeDesktop

    %% Styling
    classDef external fill:#2196F3,stroke:#1565C0,stroke-width:2px,color:#fff
    classDef user fill:#F5F5F5,stroke:#616161,stroke-width:3px,color:#1a1a1a
    classDef nowassist fill:#FFB300,stroke:#F57F17,stroke-width:2px,color:#1a1a1a
    classDef platform fill:#4CAF50,stroke:#2E7D32,stroke-width:2px,color:#fff
    classDef wdf fill:#9C27B0,stroke:#6A1B9A,stroke-width:2px,color:#fff

    class CDW external
    class FinCase,FinVar platform
    class Agent1 nowassist
    class MCPS,MCPC wdf
    class Employee,ClaudeDesktop user

```

> **Color Legend:** 🟡 Now Assist | 🟢 Platform | 🟣 Workflow Data Fabric | 🔵 External Systems | ⚪ User Interaction
>
> [📊 View High-Resolution Diagram](https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/dataflow_mcp.png)

### MCP Client Configuration

#### Hands-on: Configure MCP Client

Navigate to AI Agent Studio Settings. Add a new MCP Server entry for Neon with API Key authentication.

**Check the scope first.** The application scope (globe icon) decides where the MCP server, its alias and the agent copy are created. Click the <mark style="color:green;">**a.)**</mark> **globe icon** and make sure <mark style="color:green;">**b.)**</mark> **Forecast Variance** is selected. If it shows another scope, switch it before you continue. If the globe icon is not in the header (it moves once the Otto panel is on), use the header three-dot menu > **Scope selectors** > **Application scope**.

<figure><img src="../.gitbook/assets/sc_fund_exercise_scope.png" alt=""><figcaption></figcaption></figure>

1. Navigate to All > <mark style="color:green;">**a.)**</mark> type **AI Agent Studio** > <mark style="color:green;">**b.)**</mark> click on **Settings**. On lab.service-now.com builds the left bar can also list **Manage MCP servers** directly (or go to `/now/agent-studio/manage-mcp-servers`); in that case skip to step 2.

<figure><img src="../.gitbook/assets/sc_mcp_agent_studio_settings_nav (3).png" alt=""><figcaption></figcaption></figure>

2. In the **Settings** page > <mark style="color:green;">**a.)**</mark> go to **Manage MCP servers** > <mark style="color:green;">**b.)**</mark> click on **New**.

<figure><img src="../.gitbook/assets/sc_mcp_manage_servers_new.png" alt=""><figcaption></figcaption></figure>

3. In the **Add MCP server** dialog enter the details below. The dialog has two screens: **Name**, **Authentication type** (default **OAuth 2.1**, choose **API Key**) and **MCP server URL** first, then click **Next** and enter the **API Key**.

<mark style="color:green;">**a.)**</mark> **Name:** **Neon MCP Lab**

<mark style="color:green;">**b.)**</mark>**&#x20;Authentication type:** **API Key**

<mark style="color:green;">**c.)**</mark> **MCP server URL:** [**https://mcp.neon.tech/mcp**](https://mcp.neon.tech/mcp)

<mark style="color:green;">**d.)**</mark>**&#x20;API Key:** Bearer \<ask\_your\_lab\_guide\_for\_key>

Note: there should be the word **Bearer** as a prefix so your value in the API Key will be something like **Bearer napi\_some\_secure\_key**

<mark style="color:green;">**e.)**</mark> Click **Add**.

<figure><img src="../.gitbook/assets/sc_mcp_add_neon_server_details.png" alt=""><figcaption></figcaption></figure>

4. Two things can go wrong here. If a server with the same name already exists, the dialog fails with **Failed to create Connection Record using API key**: use a different name or remove the old one. After the server is created, open its connection (All > **Connections & Credentials** > **Connections** > the new Neon connection) and check **Connection URL**. It must read `https://mcp.neon.tech/mcp`; on the 7021 run it was saved as `https://mcp.neon.tech/` (the `/mcp` path was lost), and then adding the tool shows **Unable to fetch the tools for the MCP server**. Set the URL to `https://mcp.neon.tech/mcp` and click **Update**. The new server opens. If **Application** reads **Global**, the browser session was in Global scope: switch to **Forecast Variance** first and add the server again. Check that <mark style="color:green;">**a.)**</mark> **Application** reads **Forecast Variance**.

<figure><img src="../.gitbook/assets/sc_clabmcp_server_created.png" alt=""><figcaption></figcaption></figure>

### AI Agent Configuration

#### Hands-On: Configure new AI Agent for MCP scenario

This provides the steps needed to connect ServiceNow to an MCP ([Model Context Protocol](https://modelcontextprotocol.io/docs/getting-started/intro)) Server tool configured in Neon. ServiceNow can serve as an MCP Client to connect to any solution that has MCP support.

This exercise does not cover the creation of the MCP Service from Neon as that requires administrator rights and CDW expertise which may not be widely available to various personas.

1. Navigate to All > <mark style="color:green;">**a.)**</mark> type **AI Agent Studio** > <mark style="color:green;">**b.)**</mark> click on **Create and Manage**.

<figure><img src="../.gitbook/assets/sc_common_agent_studio_create_manage.png" alt=""><figcaption></figcaption></figure>

2. Go to **AI agents** tab > <mark style="color:green;">**a.)**</mark> click **Conditions** > <mark style="color:green;">**b.)**</mark> select **Field** as **Name** <mark style="color:green;">**c.)**</mark> **Operator** as **is** and for <mark style="color:green;">**d.)**</mark> Value type **Forecast Variance** (your agent is listed with your initials after the name) and hit **Return/Enter ↵**. Click on the <mark style="color:green;">**e.)**</mark> result.

   On lab.service-now.com builds the keyword search returns 0 rows and the agents have no initials. Use **Filter** > **Name** > **starts with** > **Forecast Variance** instead. Three agents are listed: **Forecast Variance**, **Forecast Variance Integration Hub Trigger** and **Forecast Variance Snowflake MCP**. Duplicate the one named exactly **Forecast Variance**.

<figure><img src="../.gitbook/assets/sc_zcc_agent_studio_search.png" alt=""><figcaption></figcaption></figure>

3. Click on **Forecast Variance \<your initials>** (on lab.service-now.com builds: **Forecast Variance**).

<figure><img src="../.gitbook/assets/sc_zcc_forecast_variance_agent.png" alt=""><figcaption></figcaption></figure>

4.  Click on <mark style="color:green;">**a.)**</mark> **more (vertical three dots)** > <mark style="color:green;">**b.)**</mark> **Duplicate**. You can also open the agent (click its name) and use the three-dot menu at the top right > **Duplicate**.

    <figure><img src="../.gitbook/assets/sc_mcp_duplicate_agent_menu.png" alt=""><figcaption></figcaption></figure>
5.  You will get a prompt to confirm whether you want to duplicate the agent. Click **Duplicate**.

    <figure><img src="../.gitbook/assets/sc_mcp_duplicate_confirm.png" alt=""><figcaption></figcaption></figure>
6.  The copy opens in the setup wizard (**Define the specialty**, **Add tools and information**, **Define security controls**, **Add triggers**, **Select channels and status**). In the new Agent screen, go to the **AI agent name** and rename it to **Forecast Variance Neon MCP Lab**.

    Scope: a duplicate made while the scope is **Global** lands in Global. Switch to **Forecast Variance** (header three-dot menu > **Scope selectors** > **Application scope**) before you duplicate.

    <figure><img src="../.gitbook/assets/sc_mcp_rename_agent_neon.png" alt=""><figcaption></figcaption></figure>

#### Hands-On: Configure MCP Step and Tool

Add MCP instructions to the agent specialty. Add the Run SQL MCP server tool from Neon. Configure tool name, description, and execution mode.

1. In the same **Define the specialty > Define the role and required steps > List of steps** sub-section, go to step 2 after the paragraph which starts with **Get cost center obtained in...** then add **Also run the MCP tool "Get Details via Neon MCP" as a secondary check. Only return one entry (limit = 1). Columns should be \["COST\_CENTER", "ACTUAL\_AMOUNT\_USD", "BASELINE\_AMOUNT\_USD", "VARIANCE", "VARIANCE\_PCT"]**. It should look like the screenshot below.

<figure><img src="../.gitbook/assets/sc_mcp_define_role_neon_step.png" alt=""><figcaption></figcaption></figure>

2.  Click **Save and continue**. If a **Save updates?** dialog appears, click **Save updates**.

    <figure><img src="../.gitbook/assets/sc_mcp_save_and_continue.png" alt=""><figcaption></figcaption></figure>
3.  Navigate to <mark style="color:green;">**a.)**</mark> **Add tools and information** > <mark style="color:green;">**b.)**</mark> **Add tool** > <mark style="color:green;">**c.)**</mark> **MCP server tool**.

    <figure><img src="../.gitbook/assets/sc_mcp_add_tool_neon.png" alt=""><figcaption></figcaption></figure>
4.  In the pop-up that appears, <mark style="color:green;">**a.)**</mark> click on the **dropdown** > <mark style="color:green;">**b.)**</mark> select **Neon MCP Lab**.

    <figure><img src="../.gitbook/assets/sc_mcp_select_neon.png" alt=""><figcaption></figcaption></figure>
5.  In the same pop-up, a **Select tool** list loads the tools of the Neon server (this can take a few seconds). Select the tool **Run SQL** (not **Run SQL Transaction**). The tool field then shows **run\_sql**.

    <figure><img src="../.gitbook/assets/sc_mcp_variance_baseline_neon.png" alt=""><figcaption></figcaption></figure>
6. Scroll down in the same pop-up and provide the following details. You only need to modify three settings and leave the rest as they are.

<mark style="color:green;">**a.)**</mark> **Name**: **Get Details via Neon MCP**

<mark style="color:green;">**b.)**</mark> **Tool description**:

* project\_id: bitter-lab-28038915 (snake\_case, not projectId)
* sql: SELECT cost\_center, actual\_amount\_usd, baseline\_amount\_usd, variance, variance\_pct FROM "VARIANCE\_BASELINE\_V" WHERE cost\_center = '\{cost\_center\}' LIMIT 1

<mark style="color:green;">**c.)**</mark> **Execution mode**: **Autonomous**

Scroll to the bottom of the pop-up and click **Add**.

<figure><img src="../.gitbook/assets/sc_clabmcp_tool_settings.png" alt=""><figcaption></figcaption></figure>

7.  The pop-up closes and the page shows a section **Model Context Protocol tools** with your tool, which should look like below.

    <figure><img src="../.gitbook/assets/sc_clabmcp_tools_section.png" alt=""><figcaption></figcaption></figure>
8.  Click **Save and continue**.

    <figure><img src="../.gitbook/assets/sc_common_save_and_continue (1).png" alt=""><figcaption></figcaption></figure>

#### Walkthrough: Complete AI Agent configuration

Accept default security controls. Configure channels and status. Save and test.

1.  Since this is copied from an existing AI Agent configuration, simply accept the default values for **Define security controls** and its 2 sub-items. If **Define user access** shows **Users with specific roles** with an empty **Role(s)** field, type **admin** and pick it; **Save and continue** stays disabled until a role is set. Also keep **Add triggers** blank.

    <figure><img src="../.gitbook/assets/sc_mcp_security_defaults.png" alt=""><figcaption></figcaption></figure>
2.  Finally, click on <mark style="color:green;">**a.)**</mark> **Select channels and status**. This configures the availability of the AI Agent. In this case, it is enabled and can be accessed using <mark style="color:green;">**b.)**</mark>**&#x20;Now Assist panel** (named **Otto panel** on some instances) toggled on as well as via <mark style="color:green;">**c.)**</mark>**&#x20;Now Assist in Virtual Agent** (named **Otto chat assistants** on some instances) added as chat assistant. Click <mark style="color:green;">**d.)**</mark>**&#x20;Save and test**. <mark style="color:$warning;">**Note:**</mark> if Chat Assistants (step <mark style="color:green;">**2.c..)**</mark>) does not give you options, check and execute the steps in [Lab Exercise: Integration Hub > Platform Configuration](https://servicenow-lf.gitbook.io/the-workflow-data-fabric-loom/main-exercises/lab-exercise-integration-hub#preparation-platform-configuration) > Steps 9 to 18; esp. if you are doing this lab standalone or have skipped the [Lab Exercise: Integration Hub](https://servicenow-lf.gitbook.io/the-workflow-data-fabric-loom/main-exercises/lab-exercise-integration-hub) portion.

    <figure><img src="../.gitbook/assets/sc_mcp_channels_status_neon.png" alt=""><figcaption></figcaption></figure>
3.  You **MIGHT** be alerted of potential duplicates but this is due to the multiple AI Agents created to test various integration scenarios. Click **Ignore and continue**.

    <figure><img src="../.gitbook/assets/sc_mcp_duplicate_warning.png" alt=""><figcaption></figcaption></figure>

### AI Agent Testing

#### Hands-on: Test and review Custom AI Agent

Enter test prompt to process an expense event. Verify the MCP tool returns matching cost center data from Neon.

**Before you test:** the test processes the event **EXP-2025-IT-002-1007-01**, so that record has to exist. [Open the Expense Transaction Event list](/x_snc_forecast_v_0_expense_transaction_event_list.do) and look for it. If the list is empty, create it again with step 4 of **Hands-on: Flow Execution** in [Lab Exercise: Integration Hub](../main-exercises/lab-exercise-integration-hub.md); if the event is already there, skip that. Creating it fires the agent trigger, so a Finance Case can open from that run too. Each successful test run of the agent also opens one Finance Case through **Budget Variance Analysis**, so more than one case for CC\_IT\_001 is expected.

If the list shows **No records to display**, the event is missing.

<figure><img src="../.gitbook/assets/sc_mcp_event_list_empty.png" alt=""><figcaption></figcaption></figure>

Once the event exists, the list shows one row with Event ID **EXP-2025-IT-002-1007-01** and cost center **CC\_IT\_001**.

<figure><img src="../.gitbook/assets/sc_mcp_event_list_row.png" alt=""><figcaption></figcaption></figure>

1. The test opens after **Save and test**. If it does not, go to AI Agent Studio > **Testing** > **Manual Test** > **Start manual test**, choose the test type **AI agent or workflow** and <mark style="color:green;">**a.)**</mark> pick **Forecast Variance Neon MCP Lab**. Then <mark style="color:green;">**b.)**</mark> type **Help me process EXP-2025-IT-002-1007-01** in **Task** and <mark style="color:green;">**c.)**</mark> click **Continue to test chat response**. Turn on the Otto panel and activate the default assistant first (see **Preparation: Initial Checks** in the Integration Hub page), and create the two **Invoked from AI** ACLs from that page's platform preparation, or the run stops at **Access verification** with **Access denied**.

<figure><img src="../.gitbook/assets/sc_clabmcp_test_input.png" alt=""><figcaption></figcaption></figure>

2. The chat answers and the **AI agent decision logs** run the tools one after the other: **Extract Cost Center**, **Search for Cost Center History**, **Search for Expense Transactions History**, **Get Details via Neon MCP** and **Budget Variance Analysis**. Wait until the agent shows <mark style="color:green;">**a.)**</mark> **Completed**, then find <mark style="color:green;">**b.)**</mark> **Get Details via Neon MCP** in the list.

<figure><img src="../.gitbook/assets/sc_clabmcp_test_results.png" alt=""><figcaption></figcaption></figure>

3. In the chat, **Get Details via Neon MCP** has obtained the closest match for the value of cost center CC\_IT\_001. For this exercise, we only returned the raw JSON value to demonstrate the MCP capability where we did not use any SQL or API to return the matching row; instead we just provided a high-level instruction in Step 2 of the agent. **Budget Variance Analysis** also opens a Finance Case when the cost center is over budget, and its number is part of the final answer.

#### If the test shows an error instead of results

The test chat may answer with this text instead of the review:

> Sorry, there was a problem on my side trying to complete this request. Try asking again later.
>
> There are no agents available at the moment. Please try again later.

Saving the agent can clear its **Strategy**, and an agent without a Strategy cannot run. The wizard has no field for it, so you set it in the **AI Agents** list. The screenshots show the test agent of this lab; yours is named **Forecast Variance Neon MCP Lab**.

1. Navigate to All, type **sn\_aia\_agent.list** and press **Enter**. The **AI Agents** list opens.

2. In the **Name** search box type **Forecast Variance Neon MCP Lab** and press **Enter**. Look at the **Strategy** column of your agent. If it shows <mark style="color:green;">**a.)**</mark> **(empty)**, continue. If it shows **ReAct**, the Strategy is not the cause of your error.

<figure><img src="../.gitbook/assets/sc_mcp_fix_strategy_blank.png" alt=""><figcaption></figcaption></figure>

3. Double-click the empty **Strategy** cell, type **ReAct**, select <mark style="color:green;">**a.)**</mark> **ReAct** from the list and click <mark style="color:green;">**b.)**</mark> the green check.

<figure><img src="../.gitbook/assets/sc_mcp_fix_strategy_pick.png" alt=""><figcaption></figcaption></figure>

4. The cell now shows <mark style="color:green;">**a.)**</mark> **ReAct**. Run the test again.

<figure><img src="../.gitbook/assets/sc_mcp_fix_strategy_saved.png" alt=""><figcaption></figcaption></figure>

### Conclusion

Congratulations! You have created the **MCP Server** integrations that allows ServiceNow to make use of MCP capabilities from other systems outside ServiceNow, allowing LLM-powered integrations alternative to APIs that require less development.

### Next step

You can explore a bonus use case that makes use of Stream Connect for Apache Kafka for integrations that require more throughput and data volume.

[Take me back to main page](../)
