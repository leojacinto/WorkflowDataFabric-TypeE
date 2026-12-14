---
icon: arrows-to-circle
---

# Lab Exercise: Zero Copy Connectors

## Where we are in this workshop

<figure><picture><source srcset="../.gitbook/assets/dataflow_outcome_agent_flow_zero_copy_dark.png" media="(prefers-color-scheme: dark)"><img src="../.gitbook/assets/dataflow_outcome_agent_flow_zero_copy.png" alt="Zero Copy Connectors focus: Cost Center and Expense data from CDW and ERP"></picture><figcaption></figcaption></figure>

> **Legend:** 🟤 Data | 🟣 Workflow Data Fabric | 🔵 External Systems | ↓ Takes data from

## Lab Exercise: Zero Copy Connectors

[Take me back to main page](../)

This lab will walk you through integration of data coming from Cloud Data Warehouses and ERP using Zero Copy Connectors (ZCC) for SQL and ERP respectively.

<figure><img src="../.gitbook/assets/sc_slide_zerocopy_overview.png" alt=""><figcaption></figcaption></figure>

<figure><img src="../.gitbook/assets/sc_slide_zerocopy_how_it_works.png" alt=""><figcaption></figcaption></figure>

<figure><img src="../.gitbook/assets/sc_slide_zerocopy_demo_preview.png" alt=""><figcaption></figcaption></figure>

### Lab Sections and Objectives

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-zero-copy-connectors.md#data-flow">1</a></td><td>Facilitator</td><td><strong>Context Setting:</strong> Review the data flow diagram showing how ServiceNow consumes data from Cloud Data Warehouses and ERP systems via Zero Copy Connectors for SQL and ERP.</td></tr></tbody></table>

**Preparation**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-zero-copy-connectors.md#preparation-platform-configuration">2</a></td><td>Student</td><td><strong>Platform Configuration:</strong> Complete Integration Hub platform configuration if not done. Assign <code>sn_erp_integration.erp_admin</code> role to admin user.</td></tr></tbody></table>

**Zero Copy Connector for ERP**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-zero-copy-connectors.md#walkthrough-explore-zcc-for-erp-workspace">3</a></td><td>Student</td><td><strong>ZCC for ERP Workspace:</strong> Navigate to Zero Copy Connector for ERP Home. Explore the workspace layout.</td></tr><tr><td><a href="lab-exercise-zero-copy-connectors.md#hands-on-clone-erp-data-product-for-cost-center">4</a></td><td>Student</td><td><strong>Clone ERP Data Product:</strong> Clone the OOTB CP: Cost Center model. Label it SAP Cost Center Lab followed by your initials. Assign ERP system S4D.</td></tr><tr><td><a href="lab-exercise-zero-copy-connectors.md#walkthrough-explore-zcc-for-erp-bapi-entity">5</a></td><td>Student</td><td><strong>ERP BAPI Entity:</strong> Review the BAPI_COSTCENTER_GETDETAIL1 entity. Explore Specify Inputs and Choose Outputs configurations.</td></tr><tr><td><a href="lab-exercise-zero-copy-connectors.md#walkthrough-explore-zcc-for-erp-extraction-tables">6</a></td><td>Student</td><td><strong>ERP Extraction Tables:</strong> Filter and review SAP Cost Center extraction table. Navigate to the target table containing Cost Center Master Data from SAP.</td></tr></tbody></table>

**Zero Copy Connector for SQL**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-zero-copy-connectors.md#reference-cloud-data-warehouse-source">7</a></td><td>Student</td><td><strong>Cloud Data Warehouse Source:</strong> Review the PostgreSQL table used as the source for Zero Copy for SQL (the facilitator manages the database).</td></tr><tr><td><a href="lab-exercise-zero-copy-connectors.md#walkthrough-navigation-and-review-of-zcc-connection">8</a></td><td>Student</td><td><strong>ZCC Connection Review:</strong> Navigate to Zero Copy Connectors. Review the established PostgreSQL connection details.</td></tr><tr><td><a href="lab-exercise-zero-copy-connectors.md#hands-on-configure-column-mappings">9</a></td><td>Student</td><td><strong>Configure Column Mappings:</strong> Create a data fabric table from the PostgreSQL table lab_cc_summary. Set Cost Center as a Reference field to the ERP extraction table. Set GL Account as primary key.</td></tr><tr><td><a href="lab-exercise-zero-copy-connectors.md#walkthrough-open-data-fabric-table">10</a></td><td>Student</td><td><strong>Open Data Fabric Table:</strong> Open the data fabric table and see the rows read live from PostgreSQL.</td></tr></tbody></table>

**AI Agent and Finance Operations Workspace**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-zero-copy-connectors.md#hands-on-test-the-forecast-variance-ai-agent">11</a></td><td>Student</td><td><strong>Test AI Agent:</strong> Start the Forecast Variance agent (with your initials) you built in Integration Hub from AI Agent Studio. Follow its steps in the trace log, through to the Finance Case.</td></tr><tr><td><a href="lab-exercise-zero-copy-connectors.md#completion-verify-finance-case">12</a></td><td>Student</td><td><strong>Verify the Finance Case:</strong> Navigate to Finance Operations Workspace. Find the case created by the agent.</td></tr></tbody></table>

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td><a href="lab-exercise-zero-copy-connectors.md#conclusion">13</a></td><td>Facilitator</td><td><strong>Conclusion:</strong> Walk through the complete data flow chain showing how Zero Copy Connectors bring external data into ServiceNow for AI Agent-driven case management.</td></tr></tbody></table>

### Data flow

The data flow below shows how ServiceNow consumes data from the local Expense Transaction Event table populated by REST API events. The events processed can be near-real-time or historical (e.g. transaction events after over a period of time). Aside from local tables, ServiceNow will also consume external data from a Cloud Data Warehouse and an ERP system via ZCC for SQL and ERP respectively. The data taken from the external sources will be used by an agent which will also create Finance Cases for Cost Centers which are going over budget. While majority of the workflow is handled deterministically, AI Agents will provide additional context by searching and comparing expenses and cost center histories to enrich the workflow data that will be used by the personnel in charge of the cost centers.

**Note**: future versions of this lab will include ServiceNow Enterprise Graph which will provide a universal query functionality that brings together the various internal and external data sources. As of Jan-2026, said feature is not globally available and is hence not yet included in this lab.

```mermaid
graph TB
    subgraph "User Interaction Layer"
        Employee((Employee/<br/>Finance Manager))
        EC[Employee Center or<br/> Workspace with Now Assist]
    end

    subgraph "External Systems"
        ERP[(ERP System<br/>OData Endpoint)]
        CDW[(Cloud Data<br/>Warehouse)]
    end

    subgraph "ServiceNow AI Platform"
        subgraph "Data Integration Layer"
            ZeroCopySQL[Zero Copy SQL<br/>Connection]
            ZeroCopyERP[Zero Copy ERP<br/>Connection]
        end

        subgraph "Zero Copy Tables - Read Only"
            ZCCC[(Cost Centre)]
            ZCCH[(Cost Centre</br>History)]
            ZCExp[(Expenses)]
        end

        subgraph "ServiceNow Native Tables"
            ExpenseTable[(Expense Event<br/>Line Items<br/>Scoped Table)]
            FinCase[(Finance Case<br/>Table)]
        end

        subgraph "AI & Automation"
            Agent1[Agent: Forecast<br/>Variance]
            Lookups[Record Lookups]

            FlowAction[Subflows]
        end
    end

    %% Data Flow Connections
    ERP -->|OData Feed| ZeroCopyERP
    CDW -->|Data Fabric table| ZeroCopySQL
    ZeroCopyERP --> ZCCC
    ZeroCopySQL --> ZCCH
    ZeroCopySQL --> ZCExp

    %% Agent 1 Workflow - Zero Copy Source
    ZCCC -->|Query Over-Budget| Agent1
    ZCCH -->|Historical Data| Agent1
    ZCExp -->|Expense Details| Agent1
    ExpenseTable -->|Search Similar Cases| Agent1
    FlowAction -->|Create Case| FinCase
    Agent1 <-->|Cost Center and<br/>Vendor History| Lookups
    Agent1 <-->|Extract Cost Center,<br/>Budget Variance Analysis| FlowAction

    %% User Interaction Connections
    Employee -->|Ask Questions<br/>View/Update Cases| EC
    EC -->|Search & Query| FinCase

    %% Styling
    classDef external fill:#2196F3,stroke:#1565C0,stroke-width:2px,color:#fff
    classDef user fill:#F5F5F5,stroke:#616161,stroke-width:3px,color:#1a1a1a
    classDef nowassist fill:#FFB300,stroke:#F57F17,stroke-width:2px,color:#1a1a1a
    classDef platform fill:#4CAF50,stroke:#2E7D32,stroke-width:2px,color:#fff
    classDef wdf fill:#9C27B0,stroke:#6A1B9A,stroke-width:2px,color:#fff

    class ERP,CDW external
    class ZeroCopySQL,ZeroCopyERP wdf
    class ZCCC,ZCCH,ZCExp wdf
    class ExpenseTable,FinCase platform
    class Agent1,Lookups nowassist
    class FlowAction platform
    class Employee,EC user
```

> **Color Legend:** 🟡 Now Assist | 🟢 Platform | 🟣 Workflow Data Fabric | 🔵 External Systems | ⚪ User Interaction
>
> [📊 View High-Resolution Diagram](https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/dataflow_zero_copy_connectors.png)

In this version of the lab, the agent you built in [Lab Exercise: Integration Hub](lab-exercise-integration-hub.md) reads the cost center budget from the local Cost Center Budget History table. The zero copy tables you set up here show where that data lives in the source systems; pointing the agent at them is a planned extension.

### Preparation

#### Preparation: Platform Configuration

Complete Integration Hub platform configuration if not done. Assign `sn_erp_integration.erp_admin` role to admin user.

1. If you have not done [Lab Exercise: Integration Hub](https://servicenow-lf.gitbook.io/the-workflow-data-fabric-loom/lab-exercise-integration-hub) yet, do the needed [Preparation: Platform Configuration](https://servicenow-lf.gitbook.io/the-workflow-data-fabric-loom/lab-exercise-integration-hub#preparation-platform-configuration) steps.
2. Make sure you are logged in as **admin** user.
3.  Navigate to **All** > <mark style="color:green;">**a.)**</mark> type **Users and Groups** > <mark style="color:green;">**b.)**</mark> click on **Users and Groups > Users**.

    <figure><img src="../.gitbook/assets/sc_common_agent_studio_users_nav.png" alt=""><figcaption></figcaption></figure>
4.  Search for <mark style="color:green;">**a.)**</mark> **System Administrator** then hit **Return/Enter ↵** > <mark style="color:green;">**b.)**</mark> click on **admin**.

    <figure><img src="../.gitbook/assets/sc_common_search_admin_user.png" alt=""><figcaption></figcaption></figure>
5.  In the **Roles** tab, click **Edit**.

    <figure><img src="../.gitbook/assets/sc_common_roles_tab_edit.png" alt=""><figcaption></figcaption></figure>
6.  Search for <mark style="color:green;">**a.)**</mark> **sn\_erp\_integration.erp\_admin** > <mark style="color:green;">**b.)**</mark> click on **sn\_erp\_integration.erp\_admin** > <mark style="color:green;">**c.)**</mark> click on **>** to move the role to the right panel > then <mark style="color:green;">**d.)**</mark> click **Save**.

    <figure><img src="../.gitbook/assets/sc_zcc_roles_erp_admin_save.png" alt=""><figcaption></figcaption></figure>
7.  You will get <mark style="color:green;">**a.)**</mark> messages such as **Adding Role decision\_table\_reader to admin**, there will be 4 of such messages > <mark style="color:green;">**b.)**</mark> right-click on the top panel and click **Save**.

    <figure><img src="../.gitbook/assets/sc_zcc_role_messages_save.png" alt=""><figcaption></figcaption></figure>
8.  <mark style="color:red;">**IMPORTANT**</mark>. Log out and log back in.

    <figure><img src="../.gitbook/assets/sc_common_logout.png" alt="" width="254"><figcaption></figcaption></figure>

### Zero Copy Connector for ERP

#### Walkthrough: Explore ZCC for ERP Workspace

This provides the steps needed to connect ServiceNow to the ERP system to obtain Cost Center Master data.

1.  Navigate to All > <mark style="color:green;">**a.)**</mark> type **Zero Copy Connector for ERP Home** > <mark style="color:green;">**b.)**</mark> click **Zero Copy Connector for ERP Home**.

    <figure><img src="../.gitbook/assets/sc_zcc_erp_home_nav.png" alt=""><figcaption></figcaption></figure>
2.  The **Zero Copy Connector for ERP Home** is a workspace which has the layout as below.

    <figure><img src="../.gitbook/assets/sc_zcc_erp_home_layout.png" alt=""><figcaption></figcaption></figure>

#### Hands-on: Clone ERP Data Product for Cost Center

Clone the OOTB CP: Cost Center model. Label it SAP Cost Center Lab followed by your initials. Assign ERP system S4D.

1.  Click on <mark style="color:green;">**a.)**</mark> **Models (database icon)** > <mark style="color:green;">**b.)**</mark> click **Model Name** > **more (vertical three dots)** > <mark style="color:green;">**c.)**</mark> type **CP: Cost Center** > <mark style="color:green;">**d.)**</mark> click **Apply**. We will replicate the structure of this OOTB data model.

    <figure><img src="../.gitbook/assets/sc_zcc_models_filter_cost_center.png" alt=""><figcaption></figcaption></figure>
2.  Click on **CP: Cost Center** with Short Description **Data Product: Cost Center ( Function Call )**.

    <figure><img src="../.gitbook/assets/sc_zcc_dp_cost_center_click.png" alt=""><figcaption></figcaption></figure>
3.  Note the <mark style="color:green;">**a.)**</mark> popup that indicates that you are opening an **ERP Data Product** which is delivered as OOTB templates that customers can use to ramp-up creation of ERP models, which means it cannot be edited. Click <mark style="color:green;">**b.)**</mark> **Clone** to create a copy of this model. If one or two guided-tour dialogs open on the model page, close them and answer **No** to **Stop Guided Tour**.

    <figure><img src="../.gitbook/assets/sc_zcc_clone_popup.png" alt=""><figcaption></figcaption></figure>
4.  Provide the label for the cloned model as <mark style="color:green;">**a.)**</mark> **SAP Cost Center Lab \<YOUR INITIALS>** (for example SAP Cost Center Lab QB; the lab already contains a model called SAP Cost Center Lab, so the initials keep your clone apart) and take note of the Target application which should be <mark style="color:green;">**b.)**</mark> **Forecast Variance**. Click <mark style="color:green;">**c.)**</mark> Clone this model once done.

    <figure><img src="../.gitbook/assets/sc_zcc_clone_model_details.png" alt="" width="450"><figcaption></figcaption></figure>
5.  After cloning the model you will be directed to its configuration screen. Assign the <mark style="color:green;">**a.)**</mark> ERP system name as S4D then <mark style="color:green;">**b.)**</mark> click Save. This will set up your model to use an ERP system that the ServiceNow instance is integrated to via Connections & Credentials. Then, <mark style="color:green;">**c.)**</mark> click **Manage model**.

    <figure><img src="../.gitbook/assets/sc_zcc_model_config_save.png" alt=""><figcaption></figcaption></figure>

#### Hands-on (Build Agent option): Clone ERP Data Product for Cost Center

You can let Build Agent clone the model for you.

> **Using Build Agent:** go to ServiceNow Studio, open the **Forecast Variance** app, click **Build Agent** (diamond icon) > **New conversation**, then paste the prompt. Build Agent shows each script before running it; click **Approve**. If it asks you a question, answer it in the chat. If you see a 401 error, reload the page and send the prompt again.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_ba_new_conversation.png" alt="" width="420"><figcaption></figcaption></figure>
1.  Paste this prompt and send it.

    ```
    Clone the ERP model "CP: Cost Center" (Function Call variant) as "SAP Cost Center Lab <your initials>"
    in the Forecast Variance app, and set its ERP system to S4D.
    First confirm the system property sn_erp_integration.enableModelModification is true.
    Method: from a script in the x_snc_forecast_v_0 scope, run the operation_script of the
    sys_ws_operation "CloneModel" in scope sn_erp_integration through GlideScopedEvaluator,
    with request = { pathParams: { sysId: <source sys_id>, name: <new name> } } and
    response = {}. Then look up the new model by name and set system. Stop if the name
    already exists.
    Report with gs.info: the new model's scope, origin and system, and its counts of
    operations, entities, table fields, inputs, input mappings and outputs next to the
    source's. If anything only partially inserts, roll back the run instead of leaving
    orphans.
    ```
2.  Click **Approve**. You should see the new model in **Forecast Variance** with system **S4D**, and counts that match the source (3, 29, 327, 48, 48, 29).

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_ba_approve.png" alt="" width="420"><figcaption></figcaption></figure>

#### Walkthrough: Explore ZCC for ERP BAPI Entity

Review the BAPI\_COSTCENTER\_GETDETAIL1 entity. Explore Specify Inputs and Choose Outputs configurations.

1.  Click **Read** to use a read-only operation configured in the model. ZCC for ERP models can also perform **Update** and **Create** actions.

    <figure><img src="../.gitbook/assets/sc_zcc_click_read.png" alt=""><figcaption></figcaption></figure>
2.  There is a BAPI already included in the **CP: Cost Center** model you have cloned earlier. The entity **BAPI\_COSTCENTER\_GETDETAIL1** is already configured here so you do not have to do anything. As mentioned earlier, there are other ways to obtain master data from SAP (whether it is Cost Center, Materials, etc.) such as RFC table reads or OData endpoints.

    <figure><img src="../.gitbook/assets/sc_zcc_bapi_configured.png" alt=""><figcaption></figcaption></figure>
3.  Click on **Specify Inputs**. You do not need to do anything in this screen. The intent is to provide an overview of what can be configured as fields for selections when extracting or displaying information from the ERP system. If the table, BAPI, or OData endpoint supports it, this screen can also be left blank which is an equivalent of selecting all rows/records when executing the **Read** action.

    <figure><img src="../.gitbook/assets/sc_zcc_specify_inputs.png" alt=""><figcaption></figcaption></figure>
4.  Click on **Choose outputs**. You do not need to do anything in this screen. The intent is to provide an overview of what can be configured as the output for your selection or extraction. Both **Specify inputs** and **Choose outputs** sections can be intimidating for non-SAP practitioners which led to the creation of the **Data Product** we cloned in **Step 5**. Find out more about [**ERP Data Products here**](https://store.servicenow.com/store/app/9a0ad9f41b19e650396216db234bcba9).

    <figure><img src="../.gitbook/assets/sc_zcc_choose_outputs.png" alt=""><figcaption></figcaption></figure>

#### Walkthrough: Explore ZCC for ERP Extraction Tables

Filter and review SAP Cost Center extraction table. Navigate to the target table containing Cost Center Master Data from SAP.

1.  Go to <mark style="color:green;">**a.)**</mark> **Extraction tables (Sankey diagram icon)** and click <mark style="color:green;">**b.)**</mark> **Name** > **more (vertical three dots)** > <mark style="color:green;">**c.)**</mark> type **SAP Cost Center** and <mark style="color:green;">**d.)**</mark> click **Apply**. **Extraction tables** are used as persistence layer for **ERP models**, i.e. data is stored here from Extract Transform Load (ETL) processes as an alternative to reading ERP data via Zero Copy. This is useful especially if the ERP table you are connecting to has millions of rows OR are not frequently updated. In our use case, while cost center master data is relatively small in many customer environments, they do not change frequently.

    <figure><img src="../.gitbook/assets/sc_zcc_extraction_tables_filter.png" alt=""><figcaption></figcaption></figure>
2.  Click on **SAP Cost Center**.

    <figure><img src="../.gitbook/assets/sc_zcc_sap_cost_center_click.png" alt=""><figcaption></figcaption></figure>
3.  There is a notification stating that <mark style="color:green;">**a.)**</mark> the object is in the **Zero Copy Connector for ERP application**, this is expected. Note that the <mark style="color:green;">**b.)**</mark> **ERP model** used here is different from what you have created earlier, this uses **SAP Material Transfer Cost Center**, this configuration is expected. This discrepancy is because we are not connected to a live SAP system for this exercise. The tools and configurations you have used are representative of a real SAP integration. Finally, <mark style="color:green;">**c.)**</mark> click on the **Target table link** which is **sn\_erp\_integration\_cost\_center\_list.do**.

    <figure><img src="../.gitbook/assets/sc_zcc_target_table_link.png" alt=""><figcaption></figcaption></figure>
4. This will lead to the extraction table which contains **Cost Center Master Data** from SAP. This exercise uses an extraction scenario where data from SAP is stored in ServiceNow.

<figure><img src="../.gitbook/assets/sc_zcc_cc_target_table_list.png" alt=""><figcaption></figcaption></figure>

5. Congratulations! You have set-up the integration to a Cloud Data Warehouse using Zero Copy Connector for ERP.

#### Additional Reading: Direct online read for ZCC for ERP

1. Direct online read is also possible with more details found on the blog post [Zero Copy Connector for ERP guide by Leo Francia in the ServiceNow community](https://www.servicenow.com/community/app-engine-for-erp-blogs/part-1-of-4-intelligent-erp-workflows-get-sap-data-into/ba-p/3192800).

### Zero Copy Connector for SQL

#### Reference: Cloud Data Warehouse Source

In this lab the cloud data warehouse is a **PostgreSQL** database hosted on Neon. Its table **lab\_cc\_summary** holds the 2025 actual and baseline spend for 24 cost centers, one row per cost center and GL account: cost\_center, gl\_account, fiscal\_year, period, actual\_amount\_usd, baseline\_amount\_usd, variance, variance\_pct, forecast\_source and last\_updated. Your facilitator has connected it to the instance with a read-only login, so no action needs to be done for this step.

#### Walkthrough: Navigation and Review of ZCC Connection

Navigate to Zero Copy Connectors. Review the established PostgreSQL connection.

1.  Navigate to **All** > <mark style="color:green;">**a.)**</mark> type **Zero Copy Connectors** > <mark style="color:green;">**b.)**</mark> click **Zero Copy Connectors (Workflow Data Fabric)**. This opens the **Zero Copy Connector Hub**.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_nav.png" alt="" width="320"><figcaption></figcaption></figure>
2.  Go to **Established connections** > **Forecast Variance Postgres**. <mark style="color:red;">**Note:**</mark> this connection is configured specifically for instances used in ServiceNow-led labs. <mark style="color:red;">**lab.service-now.com instances:**</mark> the connection is not there. The hub lists only **Apache Iceberg**, **SAP ECC** and **SAP S/4HANA** under **Available connectors**, and the **Established connections** are Alectri Finance FV, AlectriBigQuery, AlectriOracle, AlectriRedshift, ServiceNow local instance and Snowflake Connection. There is no **Forecast Variance Postgres** connection and no PostgreSQL tile, so the PostgreSQL parts of this page cannot be done until your facilitator adds the connection.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_established.png" alt="" width="560"><figcaption></figcaption></figure>
3.  The **Connection details** tab shows how the connection is configured: <mark style="color:green;">**a.)**</mark> a JDBC URL to the Neon database and <mark style="color:green;">**b.)**</mark> the read-only user **wdf\_lab\_reader**. No action needs to be done for this step.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_connection_details.png" alt="" width="560"><figcaption></figcaption></figure>

#### Hands-on: Configure Column Mappings

Create a data fabric table from lab\_cc\_summary. Set Cost Center as a Reference field to the ERP extraction table. Set GL Account as primary key.

If the **Data assets** tab shows an error the first time you open it, click **Refresh assets** and wait until the list loads.

1.  Go to <mark style="color:green;">**a.)**</mark> **Data assets** > <mark style="color:green;">**b.)**</mark> **public**, and beside **lab\_cc\_summary** <mark style="color:green;">**c.)**</mark> click **Create data fabric table**. This screen lists the tables in the database; this lab uses only **lab\_cc\_summary**.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_data_assets.png" alt=""><figcaption></figcaption></figure>
2.  Enter the <mark style="color:green;">**a.)**</mark> **Label**, e.g. **cc\_summ\_\<your initials>**. The <mark style="color:green;">**b.)**</mark> **Name** is filled in for you, e.g. **x\_snc\_forecast\_v\_0\_df\_cc\_summ\_lfr**, and must stay at 40 characters or fewer. Check that <mark style="color:green;">**c.)**</mark> **Application scope** shows **Forecast Variance**, then click **Continue**.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_df_label.png" alt="" width="560"><figcaption></figcaption></figure>
3.  Tick the box beside **Name** to map all 10 columns to the data fabric table. You can also pick only the columns you need, which makes the table load faster.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_select_columns.png" alt=""><figcaption></figcaption></figure>
4.  For **cost\_center**, change <mark style="color:green;">**a.)**</mark> **Type** from **String** to **Reference** (at the end of the list), then click <mark style="color:green;">**b.)**</mark> **Set Reference**. A **Reference** field points to a record in another table, so each cost center links to its master data from SAP.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_cost_center_reference.png" alt=""><figcaption></figcaption></figure>
5.  Set <mark style="color:green;">**a.)**</mark> **Table** to **SAP Cost Center** (**sn\_erp\_integration\_cost\_center**, which you set up in the ZCC for ERP exercise) and <mark style="color:green;">**b.)**</mark> **Reference key** to **Cost Center**, then click <mark style="color:green;">**c.)**</mark> **Set Reference**.

    If the **Reference key** list stays empty, your instance has no SAP Cost Center table yet: click **Cancel**, leave **cost\_center** as **String**, and continue with the next step. The rest of the exercise works the same.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_set_reference.png" alt="" width="444"><figcaption></figcaption></figure>
6.  Turn on <mark style="color:green;">**a.)**</mark> **Primary** for **gl\_account**, then click <mark style="color:green;">**b.)**</mark> **Finish**.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_primary_key.png" alt=""><figcaption></figcaption></figure>
7.  In the **Primary key defined** dialog, click **Confirm**. A primary key lets ServiceNow tell the source rows apart, and it can't be removed later.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_confirm_pk.png" alt="" width="420"><figcaption></figcaption></figure>

#### Walkthrough: Open Data Fabric Table

View the data fabric table you created and open its contents.

1.  Your table now shows under **lab\_cc\_summary**. Click <mark style="color:green;">**a.)**</mark> the three vertical dots > <mark style="color:green;">**b.)**</mark> **Open list**.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_open_list.png" alt=""><figcaption></figcaption></figure>
2.  The list shows all 24 rows, read from PostgreSQL when you open it. The data stays in the source database; nothing is copied into ServiceNow.

    <figure><img src="https://raw.githubusercontent.com/leojacinto/WorkflowDataFabric-TypeE/main/lab-guide/assets/sc_zcc_pg_df_list.png" alt=""><figcaption></figcaption></figure>
3.  Congratulations! You have set up the integration to a Cloud Data Warehouse using Zero Copy Connector for SQL.

#### Hands-on (Build Agent option): Give the Agent the PostgreSQL Data

Build Agent adds a tool to the **Forecast Variance \<your initials>** agent that reads your data fabric table, so the agent can compare the cost center's PostgreSQL summary with its budget history.

1.  In a new conversation, paste this prompt, replace **\<your table name>** with the name of your table from the previous exercise (for example **x\_snc\_forecast\_v\_0\_df\_cc\_summ\_lfr**), replace **\<your initials>** with your initials (for example **LF**) and send it.

    ```
    In the Forecast Variance app, add a tool to the existing AI agent
    "Forecast Variance <your initials>",
    named "Search for Cost Center Summary", that runs without asking. It looks up up to 12
    records in the table <your table name> by cost center, ordered by period, and returns
    period, fiscal year, actual amount, baseline amount, variance and variance percent. In
    the agent instructions, add this step after Step 3 and renumber the later steps: "Step
    4: Review PostgreSQL Cost Center Summary. Use the Search for Cost Center Summary tool
    with the cost center from Step 1 and say whether the variance is mostly positive or
    negative." Keep the agent's other tools, instructions and trigger as they are, and keep
    the trigger on. Build and install the app without creating test records.
    ```
2.  Click **Approve** each time Build Agent asks. You should see the new **Search for Cost Center Summary** tool and a **Step 4: Review PostgreSQL Cost Center Summary** in the agent's instructions, with the earlier tools and the trigger still in place.

### AI Agent and Finance Operations Workspace

#### Hands-on: Test the Forecast Variance AI Agent

The **Forecast Variance \<your initials>** agent you built in [Lab Exercise: Integration Hub](lab-exercise-integration-hub.md) checks each new expense event. Here you start it by hand from AI Agent Studio, so you can follow each step in the decision logs.

**Before you test:** the test processes the event **EXP-2025-IT-002-1007-01**, so that record has to exist. [Open the Expense Transaction Event list](/x_snc_forecast_v_0_expense_transaction_event_list.do) and look for it. If the list shows **No records to display**, create the event again with step 4 of **Hands-on: Flow Execution** in [Lab Exercise: Integration Hub](lab-exercise-integration-hub.md), then continue with the steps below. Without the event the agent reports the review as complete but the **Cost center extracted** step fails.

1.  Navigate to All > type **AI Agent Studio** and open it. Click <mark style="color:green;">**a.)**</mark> **Testing** > <mark style="color:green;">**b.)**</mark> **Start manual test**.

    <figure><img src="../.gitbook/assets/sc_zcc_ba_agent_testing.png" alt=""><figcaption></figcaption></figure>
2.  On **Test one example of behavior**, <mark style="color:green;">**a.)**</mark> choose the test type **AI agent or workflow**, <mark style="color:green;">**b.)**</mark> search for and pick **Forecast Variance \<your initials>**, <mark style="color:green;">**c.)**</mark> keep the active **Version**, <mark style="color:green;">**d.)**</mark> type **Review expense event EXP-2025-IT-002-1007-01** in **Task** and <mark style="color:green;">**e.)**</mark> click **Continue to test chat response**. The event has to exist first; see **Hands-on: Flow Execution** in [Lab Exercise: Integration Hub](lab-exercise-integration-hub.md).

    <figure><img src="../.gitbook/assets/sc_zcc_ba_agent_manual_test.png" alt=""><figcaption></figcaption></figure>
3.  The **AI agent decision logs** show each tool as it runs: <mark style="color:green;">**a.)**</mark> the agent on the map, and <mark style="color:green;">**b.)**</mark> **Extract Cost Center**, **Search for Cost Center History**, **Search for Expense Transactions History**, **Search for Cost Center Summary** (if you added it) and **Budget Variance Analysis**. Budget Variance Analysis can take a few minutes when the instance is busy. Wait until the agent shows **Completed**.

    <figure><img src="../.gitbook/assets/sc_zcc_ba_agent_test_run.png" alt=""><figcaption></figcaption></figure>
4.  When the test ends, the answer shows the cost center and vendor, the cost center's monthly budget history, the vendor's earlier transactions, and the **Finance Case** that Budget Variance Analysis created because CC_IT_001 is over budget.

#### Completion: Verify Finance Case

Navigate to Finance Operations Workspace. Find the case created by the agent.

1. Navigate to Workspaces > <mark style="color:green;">**a.)**</mark> type **Finance Operations Workspace** and click on the <mark style="color:green;">**b.)**</mark> workspace with the same name.

<figure><img src="../.gitbook/assets/sc_common_fow_nav.png" alt=""><figcaption></figcaption></figure>

2. For this exercise, we are not impersonating a persona so you remain as the System user.

<figure><img src="../.gitbook/assets/sc_common_fow_system_user.png" alt=""><figcaption></figcaption></figure>

3. Go to <mark style="color:green;">**a.)**</mark> **list (list icon)** > <mark style="color:green;">**b.)**</mark> **Lists** > <mark style="color:green;">**c.)**</mark> sort by **Number** descending/ascending > <mark style="color:green;">**d.)**</mark> or look for the Finance case created by the AI Agent, with the short description **CC_IT_001 is exceeding budget**.

<figure><img src="../.gitbook/assets/sc_zcc_finance_case_list.png" alt=""><figcaption></figcaption></figure>

### Conclusion

Congratulations! You have created the **Workflow Data Fabric** integrations that powers the **Financial Forecast Variance Agent** allowing proactive creation of cases based on multiple data sources in a complex landscape to allow proactive management of budgets.

### Next step

Let us continue building the data foundations for AI Agents to use. The next suggested exercise is the creation of the External Content Connector to SharePoint.

[Take me back to main page](../)
