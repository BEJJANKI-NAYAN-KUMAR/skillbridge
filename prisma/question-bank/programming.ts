import { mcq, coding, McqSeed, CodingSeed } from "./types";

const D = "programming";

export const programmingMcqs: McqSeed[] = [
  mcq("PRG-001", D, "C Fundamentals", "BEGINNER", "Which operator is used in C to get the memory address of a variable?", ["*", "&", "->", "."], 1, "The unary address-of operator '&' returns the memory address of its operand."),
  mcq("PRG-002", D, "C Fundamentals", "BEGINNER", "What is the return type of malloc() in C?", ["int*", "void*", "char*", "size_t"], 1, "malloc() returns a generic void* pointer that can be assigned to any object pointer type in C."),
  mcq("PRG-003", D, "C Fundamentals", "INTERMEDIATE", "What does the 'static' keyword do on a local variable inside a C function?", ["Stores it in a CPU register", "Preserves its value across function calls", "Makes it globally visible", "Prevents modification"], 1, "A static local variable has static storage duration, so its value persists between function invocations."),
  mcq("PRG-004", D, "C Fundamentals", "INTERMEDIATE", "Which header file declares strcpy() and strlen() in C?", ["<stdlib.h>", "<stdio.h>", "<string.h>", "<ctype.h>"], 2, "String manipulation functions like strcpy and strlen are declared in <string.h>."),
  mcq("PRG-005", D, "C Fundamentals", "ADVANCED", "What is undefined behavior in C?", ["A compile-time warning", "Behavior for which the C standard imposes no requirements", "A runtime exception caught by libc", "A syntax error"], 1, "The C standard places no requirements on undefined behavior such as signed integer overflow or dereferencing dangling pointers."),
  mcq("PRG-006", D, "C Fundamentals", "INTERMEDIATE", "What is the difference between a struct and a union in C?", ["Structs cannot hold pointers", "Union members share the same memory location", "Unions are dynamically allocated", "Structs are read-only"], 1, "All members of a union occupy the same memory region, sized to its largest member."),
  mcq("PRG-007", D, "C Fundamentals", "BEGINNER", "What is the size of a char in C according to the standard?", ["Always 1 byte", "Always 2 bytes", "Platform dependent (1 or 2 bytes)", "4 bytes"], 0, "By definition of the C standard, sizeof(char) is always 1 byte."),
  mcq("PRG-008", D, "C Fundamentals", "ADVANCED", "What does 'volatile' tell the C compiler about a variable?", ["Store it on the heap", "Its value may change outside the compiler's visible control", "Make operations atomic across threads", "Cache it in a register"], 1, "volatile prevents optimizations that assume the value cannot change unexpectedly (e.g., hardware registers). It does NOT guarantee atomicity."),
  mcq("PRG-009", D, "C Fundamentals", "INTERMEDIATE", "What happens when you free() a pointer twice in C?", ["Nothing, it is safe", "It frees the parent block", "Undefined behavior (double free vulnerability)", "Sets the pointer to NULL"], 2, "Double free corrupts heap allocator metadata and causes undefined behavior."),
  mcq("PRG-010", D, "C++ & STL", "BEGINNER", "Which C++ STL container provides O(1) average lookup by key?", ["std::map", "std::unordered_map", "std::set", "std::vector"], 1, "std::unordered_map uses a hash table for O(1) average lookup, unlike std::map which is a balanced BST with O(log n)."),
  mcq("PRG-011", D, "C++ & STL", "INTERMEDIATE", "What is RAII in C++?", ["Runtime Array Index Inspection", "Resource Acquisition Is Initialization", "Recursive Allocator Inline Interface", "Reference Aliased Integer Increment"], 1, "RAII ties resource lifetime (memory, locks, files) to object lifetime so destructors release resources automatically."),
  mcq("PRG-012", D, "C++ & STL", "INTERMEDIATE", "Which smart pointer allows shared ownership via reference counting in C++?", ["std::unique_ptr", "std::shared_ptr", "std::weak_ptr", "std::auto_ptr"], 1, "std::shared_ptr tracks how many owners reference an object and deletes it when the count hits zero."),
  mcq("PRG-013", D, "C++ & STL", "ADVANCED", "Why should a base class with virtual functions have a virtual destructor in C++?", ["To allow private inheritance", "To prevent object slicing", "To ensure the derived destructor runs when deleting via base pointer", "To disable copying"], 2, "Deleting a derived object through a base pointer without a virtual destructor causes undefined behavior and leaks derived resources."),
  mcq("PRG-014", D, "C++ & STL", "BEGINNER", "What is the time complexity of push_back() on std::vector (amortized)?", ["O(n)", "O(log n)", "O(1)", "O(n log n)"], 2, "std::vector grows geometrically (typically 1.5x or 2x), giving amortized O(1) push_back()."),
  mcq("PRG-015", D, "C++ & STL", "INTERMEDIATE", "What does std::move() actually do?", ["Copies memory to a new buffer", "Casts an expression to an rvalue reference", "Frees the source pointer immediately", "Swaps two variables"], 1, "std::move performs an unconditional static_cast to an rvalue reference, enabling move constructors/assignments."),
  mcq("PRG-016", D, "C++ & STL", "ADVANCED", "Which C++ cast is safest for downcasting in a polymorphic hierarchy at runtime?", ["static_cast", "reinterpret_cast", "dynamic_cast", "const_cast"], 2, "dynamic_cast checks runtime type information (RTTI) and returns nullptr (for pointers) or throws std::bad_cast on failure."),
  mcq("PRG-017", D, "C++ & STL", "INTERMEDIATE", "How does std::weak_ptr help with std::shared_ptr?", ["It speeds up dereferencing", "It breaks circular reference cycles", "It enables lock-free mutation", "It replaces raw arrays"], 1, "std::weak_ptr observes a shared object without incrementing the strong reference count, breaking ownership cycles."),
  mcq("PRG-018", D, "Java & JVM", "BEGINNER", "Which component executes compiled Java bytecode (.class files)?", ["javac", "JVM", "Maven", "JAR"], 1, "The Java Virtual Machine (JVM) loads, verifies, and executes Java bytecode."),
  mcq("PRG-019", D, "Java & JVM", "BEGINNER", "Which Java keyword prevents a class from being subclassed?", ["static", "abstract", "final", "const"], 2, "A final class cannot be extended by another class (for example, java.lang.String)."),
  mcq("PRG-020", D, "Java & JVM", "INTERMEDIATE", "What is the difference between '==' and '.equals()' for objects in Java?", ["No difference", "'==' compares references; '.equals()' compares logical equality if overridden", "'.equals()' compares memory addresses", "'==' works only on Strings"], 1, "'==' checks reference identity for objects, whereas '.equals()' checks value equality when overridden."),
  mcq("PRG-021", D, "Java & JVM", "INTERMEDIATE", "Which Java collection maintains insertion order and disallows duplicates?", ["HashSet", "TreeSet", "LinkedHashSet", "PriorityQueue"], 2, "LinkedHashSet preserves insertion order while ensuring uniqueness using a hash table + doubly linked list."),
  mcq("PRG-022", D, "Java & JVM", "INTERMEDIATE", "Why are Java Strings immutable?", ["To save RAM by never allocating", "Security, thread-safety, string pooling, and hashcode caching", "Because arrays are immutable", "JVM cannot store mutable char data"], 1, "Immutability allows safe sharing in the String pool, thread safety, cached hash codes, and safer APIs."),
  mcq("PRG-023", D, "Java & JVM", "ADVANCED", "What is a checked exception in Java?", ["An exception only thrown in production", "An exception extending Exception (excluding RuntimeException) checked at compile time", "An OutOfMemoryError subclass", "An ignored warning"], 1, "Checked exceptions must be either caught or declared in the method's throws clause at compile time."),
  mcq("PRG-024", D, "Java & JVM", "ADVANCED", "What does the Java 'synchronized' keyword guarantee?", ["Only faster execution", "Mutual exclusion and memory visibility (happens-before) on the monitor lock", "Zero deadlock risk", "Compile-time immutability"], 1, "Acquiring and releasing a monitor lock guarantees mutual exclusion and establishes happens-before visibility."),
  mcq("PRG-025", D, "Java & JVM", "BEGINNER", "Which memory area holds object instances in the JVM?", ["Stack", "Heap", "Program Counter Register", "Native Method Stack"], 1, "Java object instances are allocated on the Heap; local primitives and references live on thread stacks."),
  mcq("PRG-026", D, "Python Core", "BEGINNER", "Which Python data type is immutable?", ["list", "dict", "set", "tuple"], 3, "Tuples are immutable sequences in Python, unlike lists, dicts, and sets."),
  mcq("PRG-027", D, "Python Core", "BEGINNER", "What is the output of bool([]) in Python?", ["True", "False", "None", "Error"], 1, "Empty sequences and collections evaluate to False in Python boolean context."),
  mcq("PRG-028", D, "Python Core", "INTERMEDIATE", "What is the pitfall of using a mutable default argument like def f(x=[]):", ["SyntaxError", "The same list object is shared across calls", "It converts the list to a tuple", "It creates a memory leak only on exit"], 1, "Default parameter values are evaluated once at function definition time, so mutating x persists across calls."),
  mcq("PRG-029", D, "Python Core", "INTERMEDIATE", "What does a Python generator function use instead of return to yield values lazily?", ["emit", "yield", "next", "stream"], 1, "Using yield turns a function into a generator that produces values one at a time on demand."),
  mcq("PRG-030", D, "Python Core", "INTERMEDIATE", "What is the purpose of Python's 'with' statement?", ["Parallel execution", "Context management ensuring cleanup (e.g., closing files)", "Importing modules lazily", "Type annotation"], 1, "The 'with' statement invokes __enter__ and __exit__ to guarantee cleanup even if an exception occurs."),
  mcq("PRG-031", D, "Python Core", "ADVANCED", "What is the Global Interpreter Lock (GIL) in CPython?", ["A network firewall", "A mutex allowing only one thread to execute Python bytecode at a time", "A database transaction lock", "A module caching table"], 1, "In standard CPython, the GIL serializes execution of Python bytecode across threads, affecting CPU-bound multi-threading."),
  mcq("PRG-032", D, "Python Core", "INTERMEDIATE", "What is the difference between 'is' and '==' in Python?", ["'is' checks value equality; '==' checks identity", "'is' checks object identity; '==' checks value equality", "They are identical", "'is' only works with None"], 1, "'is' checks whether two references point to the exact same object in memory, whereas '==' invokes __eq__."),
  mcq("PRG-033", D, "Python Core", "BEGINNER", "Which comprehension creates a dictionary mapping x to x*x for x in range(5)?", ["[x: x*x for x in range(5)]", "{x: x*x for x in range(5)}", "(x: x*x for x in range(5))", "dict(x*x for x in range(5))"], 1, "Dictionary comprehensions use curly braces with key: value syntax."),
  mcq("PRG-034", D, "Python Core", "ADVANCED", "What is the time complexity of checking membership 'x in my_set' in Python on average?", ["O(n)", "O(log n)", "O(1)", "O(n^2)"], 2, "Python sets are hash tables, providing average O(1) membership tests."),
  mcq("PRG-035", D, "Python Core", "INTERMEDIATE", "What does a Python decorator do?", ["Compiles Python to C", "Wraps a function or class to extend its behavior without modifying it", "Encrypts source files", "Formats strings"], 1, "Decorators take a callable and return a modified or wrapped callable."),
  mcq("PRG-036", D, "OOP Principles", "BEGINNER", "Which OOP pillar hides internal implementation details behind a public interface?", ["Inheritance", "Encapsulation", "Overloading", "Recursion"], 1, "Encapsulation bundles data and methods while restricting direct access to internal state."),
  mcq("PRG-037", D, "OOP Principles", "BEGINNER", "Which OOP relationship is best represented by Inheritance?", ["has-a", "is-a", "uses-a", "contains-a"], 1, "Inheritance models an 'is-a' relationship (e.g., Dog is an Animal)."),
  mcq("PRG-038", D, "OOP Principles", "INTERMEDIATE", "What is polymorphism in object-oriented programming?", ["Creating multiple databases", "Ability of different objects to respond to the same interface differently", "Copying private fields", "Running code in parallel"], 1, "Polymorphism lets callers invoke the same method on base references while executing derived implementations."),
  mcq("PRG-039", D, "OOP Principles", "INTERMEDIATE", "What does the Liskov Substitution Principle (LSP) state?", ["Classes must have only one method", "Subtypes must be substitutable for their base types without breaking correctness", "Avoid interfaces completely", "Always use global state"], 1, "LSP states that code expecting a base class should behave correctly when passed any subclass."),
  mcq("PRG-040", D, "OOP Principles", "INTERMEDIATE", "What is the main difference between Composition and Inheritance?", ["Composition models 'has-a' and is more flexible; Inheritance models 'is-a'", "Inheritance is always faster", "Composition cannot use interfaces", "They are identical"], 0, "Favoring composition over inheritance reduces tight coupling and allows swapping behaviors at runtime."),
  mcq("PRG-041", D, "OOP Principles", "ADVANCED", "What does the Dependency Inversion Principle (DIP) encourage?", ["High-level modules should depend on low-level concrete classes", "Both high- and low-level modules should depend on abstractions", "Never inject dependencies", "Use static methods everywhere"], 1, "DIP decouples architecture by depending on interfaces/abstractions rather than concrete implementations."),
  mcq("PRG-042", D, "OOP Principles", "INTERMEDIATE", "What is method overloading vs method overriding?", ["Overloading changes parameters in same scope; overriding replaces a superclass method", "They mean the same thing", "Overriding happens at compile time only", "Overloading requires abstract classes"], 0, "Overloading uses same name with different signatures; overriding redefines an inherited method in a subclass."),
  mcq("PRG-043", D, "Memory Management", "BEGINNER", "Which memory region generally stores local variables and function call frames?", ["Heap", "Stack", "Disk swap", "ROM"], 1, "The call stack stores activation records (local variables, return addresses) in LIFO order."),
  mcq("PRG-044", D, "Memory Management", "BEGINNER", "What causes a stack overflow error?", ["Allocating too many large arrays on the heap", "Excessive recursion or deep call stacks exhausting stack space", "Missing semicolon", "Division by zero"], 1, "Unbounded recursion or huge stack frames overflow the fixed-size call stack."),
  mcq("PRG-045", D, "Memory Management", "INTERMEDIATE", "What is a memory leak?", ["CPU running at 100%", "Allocated heap memory that is no longer needed or reachable but never freed", "Hard drive running out of space", "Stack pointer moving downward"], 1, "A memory leak happens when dynamically allocated memory is retained without being released, gradually exhausting RAM."),
  mcq("PRG-046", D, "Memory Management", "INTERMEDIATE", "What is a dangling pointer?", ["A pointer initialized to NULL", "A pointer referencing memory that has already been freed or gone out of scope", "A pointer to a constant", "A function pointer"], 1, "Dereferencing a dangling pointer causes undefined behavior and security vulnerabilities."),
  mcq("PRG-047", D, "Memory Management", "INTERMEDIATE", "How does garbage collection typically identify unreachable objects?", ["By sorting the stack", "Tracing reachability from GC roots (mark-and-sweep) or reference counting", "Random deletion", "Checking timestamps only"], 1, "Modern GCs use tracing from roots (stack locals, globals, registers) or reference counting."),
  mcq("PRG-048", D, "Memory Management", "ADVANCED", "Why is reference counting alone insufficient for garbage collection?", ["It is too slow for integers", "It cannot reclaim cyclic references without a cycle detector", "It corrupts the stack", "It requires hardware support"], 1, "Two objects referencing each other keep non-zero ref counts even when unreachable from program roots."),
  mcq("PRG-049", D, "Java & JVM", "INTERMEDIATE", "What is the contract between hashCode() and equals() in Java?", ["If a.equals(b) is true, a.hashCode() must equal b.hashCode()", "If hashCodes match, objects must be equal", "They are unrelated", "hashCode must be random"], 0, "Equal objects must produce the same hash code so hash-based collections like HashMap work properly."),
  mcq("PRG-050", D, "C++ & STL", "INTERMEDIATE", "Which keyword avoids copying a large object passed into a function while preventing modification?", ["volatile T", "const T&", "T*", "static T"], 1, "Passing by const reference (const T&) avoids copying and disallows mutating the caller's object."),
];

export const programmingCodings: CodingSeed[] = [
  coding(
    "PRG-C01", D, "Python Core", "BEGINNER", "Sum of Even Numbers",
    "Given N integers separated by spaces, compute and print the sum of all even integers.",
    "A single line containing space-separated integers.",
    "A single integer representing the sum of even numbers.",
    "1 <= N <= 10^5, -10^6 <= a[i] <= 10^6",
    "Iterate through each integer; add it to total if n % 2 == 0.",
    [
      { input: "1 2 3 4 5 6", expectedOutput: "12", description: "Mixed positive numbers" },
      { input: "1 3 5 7", expectedOutput: "0", description: "No even numbers" },
      { input: "-4 -2 3 6", expectedOutput: "0", description: "Negative and positive evens" },
      { input: "100", expectedOutput: "100", isHidden: true, description: "Single even integer" },
    ]
  ),
  coding(
    "PRG-C02", D, "C Fundamentals", "BEGINNER", "Count Vowels in String",
    "Given a string line, count and print the total number of vowels (a, e, i, o, u, case-insensitive).",
    "A single line of text.",
    "An integer count of vowels.",
    "0 <= length <= 10^5",
    "Convert characters to lowercase and increment counter if in 'aeiou'.",
    [
      { input: "SkillBridge", expectedOutput: "3", description: "Mixed case word" },
      { input: "AEIOU", expectedOutput: "5", description: "All uppercase vowels" },
      { input: "rhythm", expectedOutput: "0", description: "No vowels" },
      { input: "Programming in C++ and Python", expectedOutput: "7", isHidden: true, description: "Sentence with spaces" },
    ]
  ),
  coding(
    "PRG-C03", D, "Python Core", "BEGINNER", "Factorial of N",
    "Compute and print N! (factorial of non-negative integer N).",
    "A single integer N.",
    "A single integer equal to N!.",
    "0 <= N <= 20",
    "Remember 0! = 1. Use a loop or iterative multiplication to avoid recursion overhead.",
    [
      { input: "0", expectedOutput: "1", description: "Zero edge case" },
      { input: "5", expectedOutput: "120", description: "Small factorial" },
      { input: "10", expectedOutput: "3628800", isHidden: true, description: "Larger factorial" },
    ]
  ),
  coding(
    "PRG-C04", D, "OOP Principles", "INTERMEDIATE", "Reverse Words Order",
    "Given a sentence with extra spaces, print the words in reverse order separated by a single space.",
    "A single line containing words separated by whitespace.",
    "Reversed words separated by a single space.",
    "1 <= length <= 10^4",
    "Split on whitespace (filtering empty tokens), reverse the array, and join with a single space.",
    [
      { input: "hello world", expectedOutput: "world hello", description: "Two words" },
      { input: "  build   clean   code  ", expectedOutput: "code clean build", description: "Extra whitespace" },
      { input: "single", expectedOutput: "single", isHidden: true, description: "Single word" },
    ]
  ),
  coding(
    "PRG-C05", D, "C++ & STL", "INTERMEDIATE", "First Non-Repeating Character",
    "Given a string S, print the first character that appears exactly once. Print -1 if none exists.",
    "A single non-empty string S (lowercase/uppercase letters).",
    "The first unique character, or -1.",
    "1 <= |S| <= 10^5",
    "Count character frequencies in a first pass, then scan S in order to return the first with count 1.",
    [
      { input: "leetcode", expectedOutput: "l", description: "First char unique" },
      { input: "aabbcc", expectedOutput: "-1", description: "All repeating" },
      { input: "loveleetcode", expectedOutput: "v", description: "Unique in middle" },
      { input: "aabbc", expectedOutput: "c", isHidden: true, description: "Unique at end" },
    ]
  ),
  coding(
    "PRG-C06", D, "Java & JVM", "INTERMEDIATE", "FizzBuzz Sequence",
    "Given integer N, print numbers from 1 to N separated by spaces. Replace multiples of 3 with Fizz, multiples of 5 with Buzz, and multiples of both with FizzBuzz.",
    "A single integer N.",
    "Space-separated sequence from 1 to N.",
    "1 <= N <= 1000",
    "Check divisibility by 15 before 3 or 5.",
    [
      { input: "5", expectedOutput: "1 2 Fizz 4 Buzz", description: "N=5" },
      { input: "15", expectedOutput: "1 2 Fizz 4 Buzz Fizz 7 8 Fizz Buzz 11 Fizz 13 14 FizzBuzz", description: "N=15 includes FizzBuzz" },
      { input: "1", expectedOutput: "1", isHidden: true, description: "N=1" },
    ]
  ),
  coding(
    "PRG-C07", D, "Python Core", "INTERMEDIATE", "Check Prime Number",
    "Given integer N, print YES if N is prime, otherwise print NO.",
    "A single integer N.",
    "YES or NO.",
    "-10^9 <= N <= 10^9",
    "Numbers <= 1 are not prime. Check divisors up to sqrt(N).",
    [
      { input: "2", expectedOutput: "YES", description: "Smallest prime" },
      { input: "1", expectedOutput: "NO", description: "Edge case 1" },
      { input: "29", expectedOutput: "YES", description: "Prime 29" },
      { input: "49", expectedOutput: "NO", isHidden: true, description: "Perfect square of prime" },
    ]
  ),
  coding(
    "PRG-C08", D, "C++ & STL", "INTERMEDIATE", "Fibonacci Nth Term",
    "Given integer N, print the N-th Fibonacci number where F(0)=0 and F(1)=1.",
    "A single integer N.",
    "The N-th Fibonacci integer.",
    "0 <= N <= 50",
    "Use an iterative DP loop with two variables in O(N) time and O(1) space.",
    [
      { input: "0", expectedOutput: "0", description: "Base case 0" },
      { input: "1", expectedOutput: "1", description: "Base case 1" },
      { input: "10", expectedOutput: "55", description: "F(10)" },
      { input: "20", expectedOutput: "6765", isHidden: true, description: "F(20)" },
    ]
  ),
  coding(
    "PRG-C09", D, "Java & JVM", "ADVANCED", "Anagram Check",
    "Given two words separated by a space, print YES if they are anagrams (case-insensitive), else NO.",
    "Two strings A and B separated by a single space.",
    "YES or NO.",
    "1 <= |A|, |B| <= 10^5",
    "Lowercase both strings and compare character frequency counts (or sorted characters).",
    [
      { input: "listen silent", expectedOutput: "YES", description: "Classic anagram" },
      { input: "hello world", expectedOutput: "NO", description: "Not anagrams" },
      { input: "Dormitory dirtyroom", expectedOutput: "YES", isHidden: true, description: "Case-insensitive" },
    ]
  ),
  coding(
    "PRG-C10", D, "Memory Management", "ADVANCED", "Run-Length Encoding",
    "Compress a string using run-length encoding (e.g., aaabbc -> a3b2c1).",
    "A single string S without spaces.",
    "The run-length encoded string.",
    "1 <= |S| <= 10^4",
    "Scan sequentially counting consecutive identical characters and append char + count.",
    [
      { input: "aaabbc", expectedOutput: "a3b2c1", description: "Standard compression" },
      { input: "abc", expectedOutput: "a1b1c1", description: "All single runs" },
      { input: "zzzz", expectedOutput: "z4", isHidden: true, description: "Single repeated run" },
    ]
  ),
];
