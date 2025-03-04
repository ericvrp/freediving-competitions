#!/usr/bin/env bun

import { checkDatabaseConsistency } from "@/lib/check-database-consistency";

//
if (require.main === module) {
  checkDatabaseConsistency().then((result) => {
    console.log(JSON.stringify(result, null, 2));
  });
}

//
export { checkDatabaseConsistency };
