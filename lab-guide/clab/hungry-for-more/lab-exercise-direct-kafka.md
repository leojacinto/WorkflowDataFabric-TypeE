---
icon: foot-wing
---

# Lab Exercise: Stream Connect for Direct Kafka

[Take me back to main page](../)

In this lab ServiceNow becomes a **Kafka consumer**. You create your own free-credit Kafka cluster on **Aiven**, publish one expense event to it, and **Stream Connect for Direct Kafka** reads it into the **Expense Transaction Event** table. The record fires the same **Forecast Variance** agent you built in the Integration Hub lab, which opens a Finance Case.

The [Integration Hub lab](../main-exercises/lab-exercise-integration-hub.md) gets expense events by calling a REST API. Here the event is pushed to a Kafka topic, and ServiceNow subscribes to the topic over the native Kafka protocol, with no MID server and no REST proxy.

### Lab Sections and Objectives

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td>1</td><td>Facilitator</td><td><strong>Context Setting:</strong> Review the data flow. A producer writes to a Kafka topic, ServiceNow consumes the topic and writes to a scoped table, and the agent reacts to the new record.</td></tr></tbody></table>

**Preparation**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td>2</td><td>Student</td><td><strong>Prerequisites:</strong> Integration Hub lab completed, scope and roles set.</td></tr></tbody></table>

**Build the Kafka source on Aiven**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td>3</td><td>Student</td><td><strong>Aiven account and Kafka service.</strong></td></tr><tr><td>4</td><td>Student</td><td><strong>Connection settings:</strong> SASL and the public certificate.</td></tr><tr><td>5</td><td>Student</td><td><strong>Topic, user and access.</strong></td></tr></tbody></table>

**Build the consumer in ServiceNow**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td>6</td><td>Student</td><td><strong>Connection:</strong> credential, alias, connection and Direct Kafka cluster, then Test Connection.</td></tr><tr><td>7</td><td>Student</td><td><strong>Consumer:</strong> topic alias, script consumer and Kafka stream.</td></tr></tbody></table>

**Run it**

<table><thead><tr><th width="83">Step</th><th width="106">Who</th><th>Description</th></tr></thead><tbody><tr><td>8</td><td>Student</td><td><strong>Produce the expense event</strong> from the Aiven console.</td></tr><tr><td>9</td><td>Student</td><td><strong>Verify:</strong> the event record, the agent and the Finance Case.</td></tr><tr><td>10</td><td>Student</td><td><strong>Clean up.</strong></td></tr></tbody></table>

### Data flow

The data flow below shows how ServiceNow consumes the Aiven Kafka topic over the Kafka protocol through Stream Connect for Direct Kafka. The script consumer writes each message to the scoped table, and each new entry triggers the AI agent, which checks the cost center against Cost Center Budget History.

```mermaid
graph TB
    subgraph "User Interaction Layer"
        Employee((Employee/<br/>Finance Manager))
        EC[Employee Center or<br/> Workspace with Now Assist]
    end

    subgraph "External Systems"
        Kafka[Aiven for<br/>Apache Kafka<br/>Topic: expense-events]
    end

    subgraph "ServiceNow AI Platform"
        subgraph "Data Integration Layer"
            StreamConnect[Stream Connect<br/>Direct Kafka<br/>Cluster, Stream, Script Consumer]
        end

        subgraph "ServiceNow Native Tables"
            ExpenseTable[(Expense Event<br/>Line Items<br/>Scoped Table)]
            BudgetTable[(Cost Center<br/>Budget History<br/>Scoped Table)]
            FinCase[(Finance Case<br/>Table)]
        end

        subgraph "AI & Automation"
            Agent2[Agent: Forecast<br/>Variance]
            Lookups[Record Lookups]
            FlowAction[Subflows]
        end
    end

    %% Data Flow Connections
    Kafka -->|Real-time Events<br/>Kafka protocol| StreamConnect
    StreamConnect -->|Write| ExpenseTable

    %% Agent Workflow
    ExpenseTable -->|Incoming Event| Agent2
    BudgetTable -->|Current Budget| Agent2
    Agent2 <-->|Cost Center and<br/>Vendor History| Lookups
    Agent2 <-->|Extract Cost Center,<br/>Budget Variance Analysis| FlowAction
    FlowAction -->|Create Case| FinCase

    %% User Interaction Connections
    Employee -->|Ask Questions<br/>View/Update Cases| EC
    EC -->|Search & Query| FinCase

    %% Styling
    classDef external fill:#2196F3,stroke:#1565C0,stroke-width:2px,color:#fff
    classDef user fill:#F5F5F5,stroke:#616161,stroke-width:3px,color:#1a1a1a
    classDef nowassist fill:#FFB300,stroke:#F57F17,stroke-width:2px,color:#1a1a1a
    classDef platform fill:#4CAF50,stroke:#2E7D32,stroke-width:2px,color:#fff
    classDef wdf fill:#9C27B0,stroke:#6A1B9A,stroke-width:2px,color:#fff

    class Kafka external
    class StreamConnect wdf
    class ExpenseTable,BudgetTable,FinCase platform
    class Agent2,Lookups nowassist
    class FlowAction platform
    class Employee,EC user
```

> **Color Legend:** 🟡 Now Assist | 🟢 Platform | 🟣 Workflow Data Fabric | 🔵 External Systems | ⚪ User Interaction
>
> [📊 View High-Resolution Diagram](../.gitbook/assets/dataflow_direct_kafka.svg)

### Preparation

1. Complete the [**Integration Hub** lab](../main-exercises/lab-exercise-integration-hub.md) first. This lab reuses the **Forecast Variance** agent and trigger that are already on your instance, so there is nothing to build for them.
2. Click the **scope** (globe icon) and select **Forecast Variance**. Everything you create below must be in this scope.
3. Ask your Lab Admin to confirm that **ServiceNow Stream Connect Kafka Connection** and **ServiceNow Stream Connect Direct Kafka** are installed on your instance and that your user has the roles `stream_connect_admin`, `stream_connect_api` and `kafka_admin`. The `admin` user can open every form in this lab.

### Build the Kafka source on Aiven

#### Aiven account and Kafka service

1.  Go to [console.aiven.io/signup](https://console.aiven.io/signup) and sign up with GitHub, Google, Microsoft or email. Aiven gives free trial credits and asks for no credit card, so nothing is billed if you forget to delete the cluster.

    <figure><img src="../assets/sc_kafka_av_signup.png" alt=""><figcaption></figcaption></figure>
2.  Choose **Apache Kafka**, accept the default project name, then click **Create service**.

    <figure><img src="../assets/sc_kafka_av_create_service_1.png" alt=""><figcaption></figcaption></figure>

    <figure><img src="../assets/sc_kafka_av_create_service_2.png" alt=""><figcaption></figcaption></figure>
3. Wait until the service status says **Running** (a few minutes).

#### Connection settings

1.  On the service **Overview**, under **Connection information** on the **Apache Kafka** tab, select <mark style="color:green;">**a.)**</mark> **SASL** as the authentication method and <mark style="color:green;">**b.)**</mark> **Public CA** as the certification authority. The public certificate is the one ServiceNow already trusts, so you do not need a truststore. Note the <mark style="color:green;">**c.)**</mark> **Host** and <mark style="color:green;">**d.)**</mark> **Port** (the port changes when you select Public CA).

    <figure><img src="../assets/sc_kafka_av_overview_ca.png" alt=""><figcaption></figcaption></figure>

#### Topic, user and access

1.  Go to **Manage stream** > **Topics** and click <mark style="color:green;">**a.)**</mark> **Create topic**.

    <figure><img src="../assets/sc_kafka_av_topics_empty.png" alt=""><figcaption></figcaption></figure>
2.  Set <mark style="color:green;">**a.)**</mark> **Topic** to `expense-events`, <mark style="color:green;">**b.)**</mark> **Replication** to `3`, <mark style="color:green;">**c.)**</mark> **Partitions** to `1`, then click <mark style="color:green;">**d.)**</mark> **Create topic**.

    <figure><img src="../assets/sc_kafka_av_create_topic.png" alt=""><figcaption></figcaption></figure>
3.  Go to **Access & Control** > **Users** and click <mark style="color:green;">**a.)**</mark> **Add service user**. Use the username `snc_lab`. The built-in `avnadmin` password is hidden, so a separate user is the simplest way to get a password you can copy.

    <figure><img src="../assets/sc_kafka_av_users.png" alt=""><figcaption></figcaption></figure>
4.  Click the <mark style="color:green;">**a.)**</mark> **copy** icon next to the `snc_lab` password and paste it somewhere safe. You need it in step 6.

    <figure><img src="../assets/sc_kafka_av_user_added.png" alt=""><figcaption></figcaption></figure>
5.  Go to **Access & Control** > **ACL** > **Add entry**. Select <mark style="color:green;">**a.)**</mark> **Aiven ACLs**, set <mark style="color:green;">**b.)**</mark> **Permission type** to `read`, <mark style="color:green;">**c.)**</mark> **Username** to `snc_lab`, <mark style="color:green;">**d.)**</mark> **Resource** to `expense-events` and click <mark style="color:green;">**e.)**</mark> **Submit**. ServiceNow only reads the topic, so read is enough.

    <figure><img src="../assets/sc_kafka_av_acl_form.png" alt=""><figcaption></figcaption></figure>

    <figure><img src="../assets/sc_kafka_av_acl_saved.png" alt=""><figcaption></figcaption></figure>

### Build the consumer in ServiceNow

#### Connection

Create these records in this order, in the **Forecast Variance** scope. Type each table name in the All menu followed by `.list`, then click **New**.

> The screenshots in this section come from a reference run that used the names `snc_lab_clab` and `expense-events_clab`. Use `snc_lab` and `expense-events` as written in the steps.

1.  **Kafka credentials** (`kafka_credentials`). Set <mark style="color:green;">**a.)**</mark> **Name** `Aiven Kafka Credential`, <mark style="color:green;">**b.)**</mark> **Security protocol** `SASL_SSL`, <mark style="color:green;">**c.)**</mark> **SASL Mechanism** `SCRAM-SHA-512`, <mark style="color:green;">**d.)**</mark> **User name** `snc_lab` and <mark style="color:green;">**e.)**</mark> **Password** the password you copied. Leave **Use SSL truststore** unticked. Save.

    <figure><img src="../assets/sc_clabkafka_sn_credential.png" alt=""><figcaption></figcaption></figure>
2.  **Connection & Credential Aliases** (`sys_alias`). Set <mark style="color:green;">**a.)**</mark> **Name** `Aiven Kafka`, <mark style="color:green;">**b.)**</mark> **Type** `Connection and Credential` and <mark style="color:green;">**c.)**</mark> **Connection type** `Kafka`. Save. The connection in the next step cannot be saved without this alias.

    <figure><img src="../assets/sc_clabkafka_sn_alias.png" alt=""><figcaption></figcaption></figure>
3.  **Kafka Connection** (`kafka_connection`). Set <mark style="color:green;">**a.)**</mark> **Name** `Aiven Kafka Connection`, <mark style="color:green;">**b.)**</mark> **Credential** `Aiven Kafka Credential`, <mark style="color:green;">**c.)**</mark> **Connection alias** `Aiven Kafka` and <mark style="color:green;">**d.)**</mark> **Bootstrap servers** `<host>:<port>` from the Aiven Overview, in one field (for example `kafka-xxxx-yourproject.k.aivencloud.com:23588`). Leave **Use MID server** unticked. Save.

    <figure><img src="../assets/sc_clabkafka_sn_connection.png" alt=""><figcaption></figcaption></figure>
4.  **Direct Kafka Clusters** (`sys_kafka_direct_cluster`). Set **Name** `Aiven Kafka Cluster` and **External Kafka** `Aiven Kafka`. Save, then click the related link **Test Direct Kafka Connection**. You should see **Connection validated**.

    <figure><img src="../assets/sc_clabkafka_sn_test_connection.png" alt=""><figcaption></figcaption></figure>
5.  Close the dialog, wait about **a minute** and reload the cluster. The topic `expense-events` is then listed under **Direct Kafka Topics**. ServiceNow cannot create topics by hand, they appear after a successful test, and the list stays empty until the first sync finishes.

    <figure><img src="../assets/sc_clabkafka_sn_cluster_topics.png" alt=""><figcaption></figcaption></figure>

> **If Test Connection fails:** "invalid credentials" means the password or user name is wrong, and "Topic authorization failed" means the read ACL is missing. A host with the port in a separate field also fails, the port must be in **Bootstrap servers**.

#### Consumer

1.  **Topic Alias** (`sys_sc_topic_alias`). Set <mark style="color:green;">**a.)**</mark> **Name** `expense-events-alias`. Save.

    <figure><img src="../assets/sc_clabkafka_sn_topic_alias.png" alt=""><figcaption></figcaption></figure>
2.  Open the topic `expense-events` from the cluster, set <mark style="color:green;">**a.)**</mark> **Topic Alias** to `expense-events-alias` and click **Update**. Link the alias here only, not in two places.

    <figure><img src="../assets/sc_clabkafka_sn_topic_linked.png" alt=""><figcaption></figcaption></figure>
3.  **Script Consumer** (`sys_kafka_script_consumer`). Set **Name** `Expense Events Consumer`, <mark style="color:green;">**a.)**</mark> **Delivery guarantee** `No lost but duplicates`, <mark style="color:green;">**b.)**</mark> **Serialization format** `Plain Text`, and paste the script below into <mark style="color:green;">**c.)**</mark> **Event consumer**. Save.

    <figure><img src="../assets/sc_clabkafka_sn_consumer.png" alt=""><figcaption></figcaption></figure>

    ```javascript
    (function process(messages) {
        var FIELDS = ['business_unit', 'cost_center', 'source_system', 'sent_from', 'billing_period',
            'correlation_id', 'service_category', 'vendor', 'invoice_id', 'schema_version',
            'gl_account', 'region', 'timestamp', 'event_id', 'priority', 'event_type'];

        for (var i = 0; i < messages.length; i++) {
            try {
                var m = JSON.parse(messages[i].message);
                if (!m.event_id) continue;

                var dup = new GlideRecord('x_snc_forecast_v_0_expense_transaction_event');
                dup.addQuery('event_id', m.event_id);
                dup.setLimit(1);
                dup.query();
                if (dup.hasNext()) continue;

                var gr = new GlideRecord('x_snc_forecast_v_0_expense_transaction_event');
                gr.initialize();
                for (var f = 0; f < FIELDS.length; f++) {
                    if (m[FIELDS[f]] !== undefined && m[FIELDS[f]] !== null) {
                        gr.setValue(FIELDS[f], String(m[FIELDS[f]]));
                    }
                }
                if (m.amount_usd !== undefined) {
                    gr.setValue('amount_usd', String(m.amount_usd).replace(/,/g, ''));
                }
                gr.setValue('owner', gs.getUserID());
                gr.insert();
            } catch (e) {
                gs.error('[EXPENSE_EVENTS_CONSUMER] ' + e + ' raw=' + messages[i].message);
            }
        }
    })(messages);
    ```

    The script does what the **Get Expense Event** action does in the Integration Hub lab: it skips an Event ID that already exists, copies the fields with the same name, removes the commas from `amount_usd` and sets **Owner** to the user the stream runs as.
4.  **Kafka Streams** (`sys_kafka_stream`). Set **Name** `Expense Events Stream`, <mark style="color:green;">**a.)**</mark> **Topic Alias** `expense-events-alias`, **Consumer** `Expense Events Consumer`, <mark style="color:green;">**b.)**</mark> **Start consuming** `All the messages stored in the topic`, <mark style="color:green;">**c.)**</mark> **Run as** `System Administrator` and **Maximum concurrency** `1`. Save, then click the related link **Activate**. Activate does nothing until the topic alias is linked to the topic in the previous step.

    <figure><img src="../assets/sc_clabkafka_sn_stream.png" alt=""><figcaption></figcaption></figure>
5.  The stream shows <mark style="color:green;">**a.)**</mark> **Active** ticked and a Kafka subscription in state **ACTIVE** with **Has Error** false.

    <figure><img src="../assets/sc_clabkafka_sn_stream_active.png" alt=""><figcaption></figcaption></figure>

### Run it

#### Produce the expense event

1. In ServiceNow, empty the **Expense Transaction Event** table the same way as in the [Integration Hub lab](../main-exercises/lab-exercise-integration-hub.md) (list `x_snc_forecast_v_0_expense_transaction_event.list`, select all, **Delete**). If you skip this, the event from the Integration Hub lab stays in the table and you will see two records in the Verify step.
2.  In the Aiven console go to **Manage stream** > **Topics** > `expense-events` > **Messages** and click **Produce message**. If Aiven asks to enable **Apache Kafka REST**, click **Enable** and reload after a minute.
3.  Keep **Format** `json` and click <mark style="color:green;">**a.)**</mark> **Next**.

    <figure><img src="../assets/sc_kafka_av_produce_format.png" alt=""><figcaption></figcaption></figure>
4.  On the <mark style="color:green;">**a.)**</mark> **Key** tab enter `"KAFKA-PA-IT003-20251112"` with the quotes.

    <figure><img src="../assets/sc_kafka_av_produce_key.png" alt=""><figcaption></figcaption></figure>
5.  On the <mark style="color:green;">**a.)**</mark> **Value** tab paste the message below into the <mark style="color:green;">**b.)**</mark> editor and click <mark style="color:green;">**c.)**</mark> **Produce**. If the editor adds an extra `}` at the end, delete it.

    ```json
    {"amount_usd": "18,450.00", "billing_period": "2025-11", "business_unit": "IT", "correlation_id": "KAFKA-PA-IT003-20251112", "cost_center": "CC_IT_002", "event_id": "EXP-2025-IT-003-1112-01", "event_type": "EXPENSE_TRANSACTION", "gl_account": 610200, "invoice_id": "PA-INV-440312", "priority": "NORMAL", "vendor": "Palo Alto", "region": "ap-southeast-2", "schema_version": 1, "sent_from": "NetworkExpenseFeed", "service_category": "Network Security", "source_system": "PaloAlto-Billing", "timestamp": "2025-11-12 09:41:07"}
    ```

    <figure><img src="../assets/sc_kafka_av_produce_value.png" alt=""><figcaption></figcaption></figure>
6.  Aiven confirms **Message has been successfully produced into topic: expense-events**.

    <figure><img src="../assets/sc_kafka_av_produced.png" alt=""><figcaption></figcaption></figure>

This is a different expense from the Integration Hub one: event **EXP-2025-IT-003-1112-01** from vendor **Palo Alto** for cost center **CC_IT_002**. Kafka keeps the message, so producing the same message again does not create a second record because the consumer skips an Event ID that exists.

#### Verify

1.  Open `x_snc_forecast_v_0_expense_transaction_event.list` within about a minute. The record <mark style="color:green;">**a.)**</mark> **EXP-2025-IT-003-1112-01** for cost center <mark style="color:green;">**b.)**</mark> **CC_IT_002** is there, with **Amount USD** 18,450 and you as **Owner**. If you did not empty the table, you also see the event from the Integration Hub lab.

    <figure><img src="../assets/sc_clabkafka_sn_expense_event.png" alt=""><figcaption></figcaption></figure>
2. The new record triggers the agent. Follow **Walkthrough: Agent Runtime** from the [Integration Hub lab](../main-exercises/lab-exercise-integration-hub.md): the ServiceNow Otto badge appears and the agent runs Extract Cost Center, Search for Cost Center History, Search for Expense Transactions History and Budget Variance Analysis. The agent can take a few minutes to start.
3.  Open **Finance Cases** and look for the case with the short description **CC_IT_002 is exceeding budget**. CC_IT_002 has no budget left, so any new expense puts it over budget.

    <figure><img src="../assets/sc_clabkafka_sn_finance_case.png" alt=""><figcaption></figcaption></figure>

### Clean up

1. In ServiceNow open the stream and click **Deactivate**.
2. In Aiven open the service and delete it from the **...** menu, so it stops using trial credits.
3. Delete the test expense event and the Finance Case if you do not need them.

### Conclusion

An external system published an event to Kafka, ServiceNow consumed it natively through Stream Connect for Direct Kafka, and the same agent that handled the REST event handled this one, with no change to the agent.

[Take me back to main page](../)
