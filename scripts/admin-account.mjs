// Trusted operator only. Never a web endpoint; no account creation, no secret output.
// node scripts/admin-account.mjs recover-owner --email person@example.test --confirm-owner-recovery
// Supply the NEW password on stdin through the host's secure operator mechanism, not argv.
import { createMysqlPool } from '../server/mysql/connection.mjs';
import { createAccountManagement } from '../server/mysql/account-management.mjs';
const args=process.argv.slice(2);
if(args.length!==4||args[0]!=='recover-owner'||args[1]!=='--email'||!args[2]?.includes('@')||args[3]!=='--confirm-owner-recovery') {
 console.error('Usage: node scripts/admin-account.mjs recover-owner --email <existing-account-email> --confirm-owner-recovery (new password on stdin)');process.exit(1);
}
if(process.stdin.isTTY) {console.error('Use the host secure input mechanism; do not place passwords in command arguments or logs.');process.exit(1);}
let pool,password='';
try {
 for await(const chunk of process.stdin) {password+=chunk.toString();if(Buffer.byteLength(password)>2048)throw Error('Input rejected.');}
 password=password.replace(/\r?\n$/,'');pool=createMysqlPool(process.env);
 await createAccountManagement(()=>pool).recover(args[2].trim().toLowerCase(),password);
 console.log('Owner recovery completed. Previous sessions and password links were revoked.');
} catch {console.error('Owner recovery failed. No credential details are displayed. Have the trusted operator inspect the deployment and migration status.');process.exitCode=1;}
finally {password='';if(pool)await pool.end();}
