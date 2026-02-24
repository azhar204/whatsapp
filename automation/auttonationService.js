import axios from "axios";

let leadStatusMeat = "Qualified";

const WORKFLOW_API_URL = 'https://www.zohoapis.com/crm/v8/settings/automation/workflow_rules';
const accessToken = "1000.902484fe9465b9e90364a1b3efa2348b.0f724db08d5e996ad845ad8de1c49188";
const webhookActionId = "5737209000010635017";

async function createWorkflowRuleWithStatus() {

  const ruleDefinition = {
    name: "Trigger Webhook when Lead is Qualified",
    description: "This rule triggers the webhook when a lead's status is set to Qualified.",
    module: {
      api_name: "Leads"
    },
    execute_when: {
      type: "create_or_edit",
      details: {
        trigger_module: {
          api_name: "Leads"
        },
        repeat: true
      }
    },
    conditions: [
      {
        sequence_number: 1,
        criteria_details: {
          criteria: {
            group_operator: "AND",
            group: [
              {
                comparator: "equal",
                field: {
                  api_name: "Lead_Status"
                },
                value: leadStatusMeat
              }
            ]
          }
        },
        instant_actions: {
          actions: [
            {
              id: webhookActionId,
              type: "webhooks"
            }
          ]
        }
      }
    ]
  };

  const data = { workflow_rules: [ruleDefinition] };

  console.log('Attempting to create workflow rule with corrected action type...');
  try {
    const response = await axios.post(WORKFLOW_API_URL, data, {
      headers: {
        'Authorization': `Zoho-oauthtoken ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log('Success! Workflow rule created.');
    console.log('Response:', response.data);

  } catch (error) {
    console.error('Error creating workflow rule:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('Request:', error.request);
    } else {
      console.error('Message:', error.message);
    }
  }
}

createWorkflowRuleWithStatus();