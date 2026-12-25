// Operator tool for certificate removal requests (see /privacy/).
//   node scripts/certificate-admin.mjs show   <certificate-id>
//   node scripts/certificate-admin.mjs revoke <certificate-id>
//   node scripts/certificate-admin.mjs delete <certificate-id>
// Needs AZURE_STORAGE_CONNECTION_STRING. A revoked certificate shows as withdrawn on its verification page and its
// PDF is no longer served; a deleted one disappears entirely.
import { TableClient } from "@azure/data-tables";

const [command, id] = process.argv.slice(2);
const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;

if (!["show", "revoke", "delete"].includes(command ?? "") || !id || !connectionString) {
  console.error("Usage: AZURE_STORAGE_CONNECTION_STRING=... node scripts/certificate-admin.mjs <show|revoke|delete> <certificate-id>");
  process.exit(2);
}
if (!/^P2080-[A-Z0-9]{2,10}-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(id)) {
  console.error("That is not a valid certificate ID.");
  process.exit(2);
}

const client = TableClient.fromConnectionString(connectionString, "pareto2080certificates", {
  allowInsecureConnection: connectionString.includes("UseDevelopmentStorage=true"),
});
const partitionKey = id.split("-")[1];

let entity;
try {
  entity = await client.getEntity(partitionKey, id);
} catch (error) {
  if (error?.statusCode === 404) {
    console.error(`Certificate ${id} not found.`);
    process.exit(1);
  }
  throw error;
}

if (command === "show") {
  const { learnerName, subjectTitle, score, total, completedAt, status } = entity;
  console.log({ id, learnerName, subjectTitle, score: `${score}/${total}`, completedAt, status });
} else if (command === "revoke") {
  await client.updateEntity({ partitionKey, rowKey: id, status: "revoked" }, "Merge");
  console.log(`Revoked ${id}.`);
} else {
  await client.deleteEntity(partitionKey, id);
  console.log(`Deleted ${id}.`);
}
