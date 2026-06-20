import { sql } from './db';

export async function logAction(
  actionType: string,
  inputSummary: string,
  outputSummary: string
): Promise<void> {
  await sql`
    INSERT INTO action_logs (action_type, input_summary, output_summary)
    VALUES (${actionType}, ${inputSummary.slice(0, 200)}, ${outputSummary.slice(0, 300)})
  `;
}
