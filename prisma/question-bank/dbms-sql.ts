import { mcq, coding, McqSeed, CodingSeed } from "./types";

const D = "dbms-sql";

export const dbmsMcqs: McqSeed[] = [
  mcq("SQL-001", D, "SQL Queries & Joins", "BEGINNER", "Which SQL clause filters grouped rows after aggregation?", ["WHERE", "HAVING", "ORDER BY", "DISTINCT"], 1, "WHERE filters rows before grouping; HAVING filters groups after GROUP BY."),
  mcq("SQL-002", D, "SQL Queries & Joins", "BEGINNER", "Which JOIN returns all rows from the left table and matched rows (or NULL) from the right table?", ["INNER JOIN", "LEFT JOIN", "RIGHT JOIN", "CROSS JOIN"], 1, "LEFT (OUTER) JOIN keeps all left-table rows regardless of match."),
  mcq("SQL-003", D, "SQL Queries & Joins", "BEGINNER", "Which SQL command removes all rows from a table while keeping its schema intact?", ["DROP TABLE", "DELETE / TRUNCATE", "ALTER TABLE", "REMOVE"], 1, "TRUNCATE (and DELETE without WHERE) clears rows without dropping the table definition."),
  mcq("SQL-004", D, "SQL Queries & Joins", "INTERMEDIATE", "What is the difference between UNION and UNION ALL?", ["UNION removes duplicates; UNION ALL keeps all rows", "UNION ALL removes duplicates", "UNION is faster", "They are identical"], 0, "UNION deduplicates via sorting/hashing; UNION ALL concatenates directly and is faster."),
  mcq("SQL-005", D, "SQL Queries & Joins", "INTERMEDIATE", "What does COUNT(column_name) count compared to COUNT(*)?", ["COUNT(column) counts only non-NULL values; COUNT(*) counts all rows", "COUNT(*) ignores NULL rows", "They are identical", "COUNT(column) ignores duplicates"], 0, "Aggregate functions like COUNT(col) skip NULLs unless using COUNT(*)."),
  mcq("SQL-006", D, "SQL Queries & Joins", "INTERMEDIATE", "Which SQL window function assigns consecutive ranks with NO gaps on ties?", ["RANK()", "DENSE_RANK()", "ROW_NUMBER()", "NTILE()"], 1, "DENSE_RANK() produces 1, 1, 2 on ties; RANK() leaves a gap (1, 1, 3)."),
  mcq("SQL-007", D, "SQL Queries & Joins", "ADVANCED", "What is a correlated subquery?", ["A query using JOINs", "An inner subquery that references columns from the outer query and runs per outer row", "A query with CTEs", "A cached view"], 1, "Correlated subqueries depend on outer row values and can be slow if not rewritten as JOIN/EXISTS."),
  mcq("SQL-008", D, "SQL Queries & Joins", "INTERMEDIATE", "In SQL execution order, which clause executes FIRST logically?", ["SELECT", "FROM", "WHERE", "ORDER BY"], 1, "Logical order: FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT."),
  mcq("SQL-009", D, "SQL Queries & Joins", "BEGINNER", "What does a PRIMARY KEY constraint guarantee?", ["Nullable values", "Unique and NOT NULL identity for each row", "Duplicate allowed with index", "Auto encryption"], 1, "A primary key uniquely identifies each row and forbids NULLs."),
  mcq("SQL-010", D, "SQL Queries & Joins", "INTERMEDIATE", "What is the danger of using NOT IN (subquery) if the subquery returns a NULL?", ["Syntax error", "The entire condition evaluates to UNKNOWN/empty set", "It runs twice", "It deletes NULLs"], 1, "In three-valued SQL logic, x != NULL is UNKNOWN, so NOT IN returns zero rows if any NULL exists. Prefer NOT EXISTS."),
  mcq("SQL-011", D, "Normalization", "BEGINNER", "What does First Normal Form (1NF) require?", ["No foreign keys", "Atomic (indivisible) column values with no repeating groups", "Only integer keys", "Separate read/write DBs"], 1, "1NF requires each field to hold a single atomic value."),
  mcq("SQL-012", D, "Normalization", "INTERMEDIATE", "Second Normal Form (2NF) eliminates which type of dependency?", ["Transitive dependency", "Partial dependency of non-key attributes on part of a composite primary key", "Foreign key constraints", "Indexes"], 1, "In 2NF, every non-prime attribute must depend on the entire primary key."),
  mcq("SQL-013", D, "Normalization", "INTERMEDIATE", "Third Normal Form (3NF) eliminates which dependency?", ["Partial dependency", "Transitive dependency (non-key -> non-key)", "Primary key", "Unique constraints"], 1, "3NF requires non-key attributes depend only on candidate keys (not through another non-key attribute)."),
  mcq("SQL-014", D, "Normalization", "ADVANCED", "How is BCNF (Boyce-Codd Normal Form) stricter than 3NF?", ["For every non-trivial functional dependency X -> Y, X must be a superkey", "Disallows all joins", "Allows repeating groups", "Requires UUID keys"], 0, "BCNF eliminates anomalies left in 3NF when overlapping composite candidate keys exist."),
  mcq("SQL-015", D, "Normalization", "INTERMEDIATE", "Why do teams sometimes intentionally denormalize schemas?", ["To save disk space", "To speed up read-heavy analytics queries by avoiding expensive joins", "To enforce stricter ACID", "To prevent backups"], 1, "Denormalization trades write complexity and redundancy for faster reads."),
  mcq("SQL-016", D, "Indexing & B-Trees", "BEGINNER", "What is the main benefit of a database index?", ["Reduces write cost", "Accelerates read lookups by avoiding full table scans", "Encrypts data", "Compresses blobs"], 1, "Indexes speed up SELECT/WHERE/JOIN lookups at the cost of extra disk space and slower writes."),
  mcq("SQL-017", D, "Indexing & B-Trees", "INTERMEDIATE", "Which index data structure is the default in PostgreSQL, MySQL InnoDB, and SQLite?", ["Hash Table", "B-Tree / B+ Tree", "Trie", "Skip List"], 1, "B+ Trees support equality, range queries, sorting, and disk page locality efficiently."),
  mcq("SQL-018", D, "Indexing & B-Trees", "INTERMEDIATE", "What is the leftmost prefix rule for composite index (a, b, c)?", ["Query can only filter on c", "Index optimizes queries starting with (a), (a,b), or (a,b,c)", "Columns are indexed alphabetically", "Indexes apply only to JOINs"], 1, "A composite B+ tree sorts first by a, then b, then c."),
  mcq("SQL-019", D, "Indexing & B-Trees", "ADVANCED", "What is a covering index?", ["An index that encrypts all columns", "An index containing all columns needed by a query so the table heap doesn't need to be read", "A primary key", "A partial backup"], 1, "Index-only scans avoid costly random table lookups."),
  mcq("SQL-020", D, "Indexing & B-Trees", "INTERMEDIATE", "Why can excessive indexing hurt an OLTP database?", ["Reads get slower", "Every INSERT/UPDATE/DELETE must update every affected index", "SQLite forbids > 2 indexes", "Breaks ACID"], 1, "Indexes add write amplification and storage overhead."),
  mcq("SQL-021", D, "Indexing & B-Trees", "INTERMEDIATE", "Which query pattern often prevents standard B-tree index usage?", ["WHERE id = 42", "WHERE name LIKE '%son'", "WHERE created_at >= '2026-01-01'", "WHERE id IN (1,2,3)"], 1, "A leading wildcard ('%son') cannot seek into a sorted B-tree prefix."),
  mcq("SQL-022", D, "Transactions & ACID", "BEGINNER", "What does the 'A' in ACID stand for?", ["Availability", "Atomicity", "Authentication", "Aggregation"], 1, "Atomicity means all operations in a transaction succeed together or roll back completely."),
  mcq("SQL-023", D, "Transactions & ACID", "BEGINNER", "What does the 'D' in ACID guarantee?", ["Duplication", "Durability (committed changes survive crashes/power loss)", "Decoupling", "Denormalization"], 1, "Write-ahead logging (WAL) ensures committed data persists across crashes."),
  mcq("SQL-024", D, "Transactions & ACID", "INTERMEDIATE", "What does Isolation mean in ACID?", ["Databases cannot connect to the internet", "Concurrent transactions execute without interfering to corrupt state", "Each user gets a separate database", "Tables cannot have foreign keys"], 1, "Isolation prevents anomalies like dirty reads, non-repeatable reads, and phantom reads."),
  mcq("SQL-025", D, "Transactions & ACID", "INTERMEDIATE", "What is a dirty read?", ["Reading expired cache", "Reading uncommitted changes from another transaction that may roll back", "Reading NULL values", "Scanning without an index"], 1, "READ COMMITTED and higher isolation levels prevent dirty reads."),
  mcq("SQL-026", D, "Transactions & ACID", "ADVANCED", "What is a phantom read?", ["Missing table error", "Re-running a range query within a transaction sees newly inserted/deleted rows from another committed transaction", "Corrupted disk sector", "Deadlock timeout"], 1, "SERIALIZABLE (and snapshot isolation in many engines) protects against phantoms."),
  mcq("SQL-027", D, "Transactions & ACID", "INTERMEDIATE", "How does Write-Ahead Logging (WAL) ensure crash recovery?", ["Logs changes after flushing pages", "Writes redo/undo records to durable log before modifying main data pages", "Copies the full DB every second", "Disables transactions"], 1, "WAL enables atomic rollback and durable replay after unexpected shutdowns."),
  mcq("SQL-028", D, "Concurrency Control", "INTERMEDIATE", "What is MVCC (Multi-Version Concurrency Control)?", ["Storing multiple tables", "Keeping row versions so readers do not block writers and writers do not block readers", "A backup strategy", "Password hashing"], 1, "PostgreSQL, MySQL InnoDB, and SQLite WAL mode use MVCC for high concurrency."),
  mcq("SQL-029", D, "Concurrency Control", "INTERMEDIATE", "What causes a database deadlock?", ["Disk full", "Two or more transactions cyclically waiting on locks held by each other", "Missing index", "Large SELECT query"], 1, "DBMS detects deadlock cycles and aborts a victim transaction to break the wait."),
  mcq("SQL-030", D, "Concurrency Control", "ADVANCED", "What is the difference between optimistic and pessimistic locking?", ["Optimistic assumes conflicts are rare and checks version on write; pessimistic locks rows upfront", "Pessimistic never uses locks", "Optimistic blocks all readers", "They are identical"], 0, "Optimistic locking uses a version/timestamp column; pessimistic uses SELECT ... FOR UPDATE."),
  mcq("SQL-031", D, "Concurrency Control", "INTERMEDIATE", "Which lock mode allows multiple concurrent readers but blocks writers?", ["Exclusive (X) lock", "Shared (S) lock", "Drop lock", "Page fault"], 1, "Shared locks permit concurrent reads; exclusive locks require sole access for writes."),
  mcq("SQL-032", D, "Schema Design", "BEGINNER", "Which constraint enforces referential integrity between two tables?", ["CHECK", "FOREIGN KEY", "DEFAULT", "INDEX"], 1, "A foreign key ensures child rows reference an existing parent key."),
  mcq("SQL-033", D, "Schema Design", "BEGINNER", "How is a many-to-many (M:N) relationship modeled in a relational database?", ["Adding an array column", "Creating a junction (join) table with foreign keys to both tables", "Storing CSV strings", "Duplicate columns"], 1, "A junction table cleanly normalizes M:N relationships (e.g., Students <-> Courses via Enrollments)."),
  mcq("SQL-034", D, "Schema Design", "INTERMEDIATE", "What does ON DELETE CASCADE do on a foreign key?", ["Prevents deletion", "Automatically deletes referencing child rows when the parent row is deleted", "Sets child keys to 0", "Creates a backup"], 1, "CASCADE keeps referential integrity by removing dependent children automatically."),
  mcq("SQL-035", D, "Schema Design", "INTERMEDIATE", "What is a surrogate key?", ["A composite natural key", "An artificial identifier with no business meaning (e.g., auto-increment ID or UUID)", "A foreign key", "A password hash"], 1, "Surrogate keys remain stable even if business fields like email or name change."),
  mcq("SQL-036", D, "Schema Design", "INTERMEDIATE", "Which SQL command is part of DDL (Data Definition Language)?", ["SELECT", "INSERT", "ALTER TABLE", "UPDATE"], 2, "CREATE, ALTER, and DROP define schema structure (DDL)."),
  mcq("SQL-037", D, "Schema Design", "INTERMEDIATE", "Which SQL command is part of DML (Data Manipulation Language)?", ["CREATE", "DROP", "UPDATE", "GRANT"], 2, "SELECT, INSERT, UPDATE, and DELETE manipulate table data (DML)."),
  mcq("SQL-038", D, "Schema Design", "INTERMEDIATE", "Why should monetary values NOT be stored as FLOAT/DOUBLE in SQL?", ["Too slow", "Binary floating-point causes rounding inaccuracies; use DECIMAL/NUMERIC or integer cents", "Cannot be indexed", "Breaks GROUP BY"], 1, "Exact arithmetic requires DECIMAL(p, s) or storing minor currency units as integers."),
  mcq("SQL-039", D, "SQL Queries & Joins", "INTERMEDIATE", "What is the purpose of a CTE (Common Table Expression using WITH)?", ["Creates a permanent table", "Defines a named temporary result set improving readability and supporting recursion", "Speeds up writes", "Encrypts joins"], 1, "CTEs make complex queries modular and allow recursive graph/tree queries."),
  mcq("SQL-040", D, "SQL Queries & Joins", "BEGINNER", "Which function replaces a NULL value with a specified fallback in standard SQL?", ["CONCAT", "COALESCE", "SUBSTRING", "LEN"], 1, "COALESCE(a, b, 0) returns the first non-NULL expression."),
  mcq("SQL-041", D, "Transactions & ACID", "INTERMEDIATE", "Which SQL isolation level is the strictest?", ["READ UNCOMMITTED", "READ COMMITTED", "REPEATABLE READ", "SERIALIZABLE"], 3, "SERIALIZABLE guarantees equivalence to serial execution order."),
  mcq("SQL-042", D, "Indexing & B-Trees", "ADVANCED", "What is cardinality in the context of database indexing?", ["Table disk size", "Number of distinct values in a column (high cardinality favors indexing)", "Number of joins", "CPU cores"], 1, "Columns like user_id (high cardinality) benefit far more from B-tree indexes than boolean flags."),
  mcq("SQL-043", D, "SQL Queries & Joins", "ADVANCED", "What does EXPLAIN (or EXPLAIN ANALYZE) show?", ["Password hashes", "The query planner's execution strategy (scans, joins, indexes, costs)", "Git history", "Column permissions"], 1, "EXPLAIN reveals whether a query performs a sequential scan or uses an index."),
  mcq("SQL-044", D, "Schema Design", "BEGINNER", "What is a database View?", ["A physical duplicate table", "A saved SQL query presented as a virtual table", "A backup archive", "An error log"], 1, "Views encapsulate reusable queries and can simplify access control."),
  mcq("SQL-045", D, "SQL Queries & Joins", "INTERMEDIATE", "What is the N+1 query problem in ORMs like Prisma?", ["Syntax error", "Running 1 query for parent rows plus N separate queries for each parent's children", "Missing primary key", "Memory leak in SQL"], 1, "Solve N+1 using eager loading (JOIN / include / batch IN queries)."),
  mcq("SQL-046", D, "Normalization", "BEGINNER", "What is a candidate key?", ["Any nullable column", "A minimal set of attributes that uniquely identifies each row", "An unused index", "A foreign key"], 1, "One candidate key is chosen as the primary key; others become alternate unique keys."),
  mcq("SQL-047", D, "Schema Design", "ADVANCED", "What is the advantage of parameterized queries / prepared statements?", ["Shorter SQL text", "Prevents SQL injection by separating SQL structure from bound parameter values", "Bypasses indexes", "Caches all rows forever"], 1, "Prepared statements ensure user input is never parsed as executable SQL."),
  mcq("SQL-048", D, "Transactions & ACID", "BEGINNER", "Which SQL keyword saves all changes made in the current transaction permanently?", ["SAVE", "COMMIT", "ROLLBACK", "APPLY"], 1, "COMMIT finalizes and persists a transaction; ROLLBACK reverts it."),
  mcq("SQL-049", D, "SQL Queries & Joins", "INTERMEDIATE", "Which operator matches a value against a range inclusively in SQL?", ["IN", "BETWEEN", "LIKE", "EXISTS"], 1, "x BETWEEN a AND b is equivalent to x >= a AND x <= b."),
  mcq("SQL-050", D, "Schema Design", "INTERMEDIATE", "When is SQLite a strong choice vs PostgreSQL?", ["SQLite for local/embedded/single-writer apps; PostgreSQL for multi-user concurrent production SaaS", "SQLite for massive distributed OLTP", "PostgreSQL cannot run locally", "No difference"], 0, "SQLite excels locally and embedded, while Postgres scales for serverless/multi-writer production."),
];

export const dbmsCodings: CodingSeed[] = [
  coding(
    "SQL-C01", D, "SQL Queries & Joins", "BEGINNER", "Aggregate Total Sales by Category",
    "Given lines of 'category,amount' (until EOF), print each category and its total sales sorted alphabetically by category as 'category total'.",
    "Multiple lines, each 'category,integer_amount'.",
    "One line per category: 'category total', sorted alphabetically.",
    "1 <= lines <= 10^4",
    "Accumulate sums in a hash map (like SQL GROUP BY + SUM), then sort keys.",
    [
      { input: "Books,100\nTech,250\nBooks,50\nTech,150", expectedOutput: "Books 150\nTech 400", description: "Two categories" },
      { input: "Food,40", expectedOutput: "Food 40", description: "Single row" },
      { input: "Z,10\nA,20\nA,5", expectedOutput: "A 25\nZ 10", isHidden: true, description: "Sorted output" },
    ]
  ),
  coding(
    "SQL-C02", D, "SQL Queries & Joins", "INTERMEDIATE", "Find Duplicate Emails",
    "Given space-separated emails, print all emails appearing more than once in sorted order (space-separated). Print NONE if no duplicates.",
    "A single line of space-separated email strings.",
    "Sorted duplicate emails separated by spaces, or NONE.",
    "1 <= N <= 10^4",
    "Equivalent to GROUP BY email HAVING COUNT(*) > 1.",
    [
      { input: "a@x.com b@x.com a@x.com c@x.com b@x.com", expectedOutput: "a@x.com b@x.com", description: "Two duplicates" },
      { input: "a@x.com b@x.com c@x.com", expectedOutput: "NONE", description: "All unique" },
      { input: "z@y.com z@y.com z@y.com", expectedOutput: "z@y.com", isHidden: true, description: "Repeated thrice" },
    ]
  ),
  coding(
    "SQL-C03", D, "SQL Queries & Joins", "INTERMEDIATE", "Top N Scores (LIMIT & ORDER BY)",
    "Given K on line 1 and space-separated scores on line 2, print the top K scores in descending order.",
    "Line 1: integer K. Line 2: space-separated integer scores.",
    "Top K scores descending, space-separated.",
    "1 <= K <= N <= 10^4",
    "Sort descending and slice the first K elements (SQL ORDER BY score DESC LIMIT K).",
    [
      { input: "3\n70 95 82 60 88", expectedOutput: "95 88 82", description: "Top 3" },
      { input: "2\n50 50 40", expectedOutput: "50 50", description: "With tie" },
      { input: "1\n42", expectedOutput: "42", isHidden: true, description: "Single score" },
    ]
  ),
  coding(
    "SQL-C04", D, "SQL Queries & Joins", "INTERMEDIATE", "Inner Join Two Tables",
    "Given table A (N lines of 'id name'), then table B (M lines of 'id dept'), print matching 'name dept' lines sorted by id.",
    "Line 1: N. Next N lines: id name. Next line: M. Next M lines: id dept.",
    "Sorted by id: 'name dept' per matched id.",
    "1 <= N, M <= 1000",
    "Index table A by id in a hash map, iterate B matching keys (hash join).",
    [
      { input: "2\n1 Alice\n2 Bob\n2\n2 Eng\n3 Ops", expectedOutput: "Bob Eng", description: "Single match" },
      { input: "2\n1 Alice\n2 Bob\n2\n1 Design\n2 Eng", expectedOutput: "Alice Design\nBob Eng", isHidden: true, description: "Both match" },
    ]
  ),
  coding(
    "SQL-C05", D, "SQL Queries & Joins", "BEGINNER", "Count Distinct Values",
    "Given space-separated tokens, print the count of distinct tokens (SQL COUNT(DISTINCT col)).",
    "A single line of space-separated tokens.",
    "An integer count of unique tokens.",
    "1 <= N <= 10^5",
    "Insert tokens into a Set and print its size.",
    [
      { input: "sql nosql sql postgres redis sql", expectedOutput: "4", description: "Repeated tokens" },
      { input: "a a a", expectedOutput: "1", description: "All same" },
      { input: "x y z", expectedOutput: "3", isHidden: true, description: "All unique" },
    ]
  ),
  coding(
    "SQL-C06", D, "Transactions & ACID", "INTERMEDIATE", "Detect Transaction Balance Error",
    "Given starting balance on line 1, and space-separated signed transactions (+deposit / -withdraw) on line 2, simulate atomic validation: if balance ever goes below 0, print ROLLBACK <initial>; else print COMMIT <final>.",
    "Line 1: initial balance. Line 2: space-separated integer deltas.",
    "COMMIT <final> or ROLLBACK <initial>.",
    "0 <= initial <= 10^6",
    "Apply each delta to a temp variable; if negative, abort and restore initial balance.",
    [
      { input: "100\n50 -30 -40", expectedOutput: "COMMIT 80", description: "Valid transactions" },
      { input: "50\n-80 100", expectedOutput: "ROLLBACK 50", description: "Overdraft mid-transaction" },
      { input: "20\n-20", expectedOutput: "COMMIT 0", isHidden: true, description: "Exact zero balance" },
    ]
  ),
  coding(
    "SQL-C07", D, "SQL Queries & Joins", "INTERMEDIATE", "Dense Rank Scores",
    "Given space-separated integer scores, print each score's DENSE_RANK (highest score = 1) in original input order.",
    "A single line of space-separated integers.",
    "Space-separated dense ranks.",
    "1 <= N <= 10^4",
    "Sort unique scores descending to assign rank 1..K, then map original scores to their ranks.",
    [
      { input: "100 90 90 80", expectedOutput: "1 2 2 3", description: "Tie with no gap" },
      { input: "50 100 75", expectedOutput: "3 1 2", description: "Unsorted scores" },
      { input: "10 10 10", expectedOutput: "1 1 1", isHidden: true, description: "All tied" },
    ]
  ),
  coding(
    "SQL-C08", D, "Normalization", "ADVANCED", "Compute Functional Closure Attribute Count",
    "Given starting attribute set on line 1 (comma-separated) and functional dependencies 'A->B' on subsequent lines, print how many total attributes are in the attribute closure.",
    "Line 1: comma-separated attributes. Next lines: X->Y rules.",
    "An integer size of the closed attribute set.",
    "1 <= FDs <= 50",
    "Repeatedly add Y to the closure set whenever all attributes of X are in closure, until fixed point.",
    [
      { input: "A\nA->B\nB->C\nD->E", expectedOutput: "3", description: "Closure {A,B,C}" },
      { input: "X,Y\nX,Y->Z\nZ->W", expectedOutput: "4", isHidden: true, description: "Composite LHS" },
    ]
  ),
  coding(
    "SQL-C09", D, "Schema Design", "BEGINNER", "Filter Non-Null Values",
    "Given comma-separated entries where missing fields are 'NULL', print the average of valid numeric entries rounded to 2 decimals.",
    "A single line of comma-separated integers or 'NULL'.",
    "Average formatted to 2 decimal places (or 0.00 if all NULL).",
    "1 <= N <= 10^4",
    "Ignore 'NULL' tokens just like SQL AVG(col).",
    [
      { input: "10,NULL,20,30,NULL", expectedOutput: "20.00", description: "Mixed NULLs" },
      { input: "NULL,NULL", expectedOutput: "0.00", description: "All NULL" },
      { input: "1,2", expectedOutput: "1.50", isHidden: true, description: "Decimal result" },
    ]
  ),
  coding(
    "SQL-C10", D, "Indexing & B-Trees", "ADVANCED", "Leftmost Prefix Index Match",
    "Given composite index columns comma-separated on line 1 and queried WHERE columns comma-separated on line 2, print how many leading index columns match in the query.",
    "Line 1: index columns. Line 2: queried columns.",
    "Integer count of consecutive leading indexed columns matched.",
    "1 <= columns <= 20",
    "Iterate index columns from index 0; increment count while present in query set, stop at first miss.",
    [
      { input: "a,b,c\nb,a", expectedOutput: "2", description: "a and b match" },
      { input: "a,b,c\nb,c", expectedOutput: "0", description: "Missing leading column a" },
      { input: "org_id,user_id,created_at\norg_id,created_at", expectedOutput: "1", isHidden: true, description: "Gap after org_id" },
    ]
  ),
];
