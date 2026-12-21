import type { SymbolEntry } from "./types";

function fn(name: string, params: string[], detail: string, doc?: string): SymbolEntry {
  return {
    name,
    kind: "function",
    detail,
    documentation: doc,
    insertText: name,
    params,
  };
}

function method(name: string, params: string[], detail: string, doc?: string): SymbolEntry {
  return { ...fn(name, params, detail, doc), kind: "method" };
}

// ---------------------------------------------------------------------------
// Python
// ---------------------------------------------------------------------------

export const PYTHON_BUILTINS: SymbolEntry[] = [
  fn("len", ["obj"], "len(obj) -> int", "Return the number of items in a container."),
  fn("range", ["stop"], "range(start, stop[, step])", "Return an immutable sequence of numbers."),
  fn("enumerate", ["iterable"], "enumerate(iterable, start=0)", "Yield (index, item) pairs."),
  fn("zip", ["iter1", "iter2"], "zip(*iterables)", "Iterate over several iterables in parallel."),
  fn("sorted", ["iterable"], "sorted(iterable, *, key=None, reverse=False)", "Return a new sorted list."),
  fn("reversed", ["seq"], "reversed(seq)", "Return a reverse iterator."),
  fn("sum", ["iterable"], "sum(iterable, start=0)", "Sum items of an iterable."),
  fn("min", ["iterable"], "min(iterable, *[, key])", "Return the smallest item."),
  fn("max", ["iterable"], "max(iterable, *[, key])", "Return the largest item."),
  fn("abs", ["x"], "abs(x)", "Return the absolute value of a number."),
  fn("map", ["func", "iterable"], "map(func, *iterables)", "Apply func to every item of iterable."),
  fn("filter", ["func", "iterable"], "filter(func, iterable)", "Construct an iterator from items where func is true."),
  fn("any", ["iterable"], "any(iterable) -> bool", "Return True if any element is truthy."),
  fn("all", ["iterable"], "all(iterable) -> bool", "Return True if all elements are truthy."),
  fn("isinstance", ["obj", "cls"], "isinstance(obj, classinfo) -> bool", "Check if obj is an instance of cls."),
  fn("print", ["value"], "print(*objects, sep=' ', end='\\n')", "Print objects to stdout."),
  fn("input", [], "input(prompt='') -> str", "Read a line from stdin."),
  fn("int", ["x"], "int(x, base=10) -> int", "Convert to integer."),
  fn("float", ["x"], "float(x) -> float", "Convert to floating point number."),
  fn("str", ["x"], "str(object='') -> str", "Convert to string."),
  fn("list", ["iterable"], "list(iterable) -> list", "Create a list."),
  fn("dict", [], "dict(**kwargs) -> dict", "Create a dictionary."),
  fn("set", ["iterable"], "set(iterable) -> set", "Create a set."),
];

export const PYTHON_MODULES: Record<string, SymbolEntry[]> = {
  math: [
    fn("sqrt", ["x"], "math.sqrt(x) -> float"),
    fn("gcd", ["a", "b"], "math.gcd(*integers) -> int"),
    fn("lcm", ["a", "b"], "math.lcm(*integers) -> int"),
    fn("floor", ["x"], "math.floor(x) -> int"),
    fn("ceil", ["x"], "math.ceil(x) -> int"),
    fn("log2", ["x"], "math.log2(x) -> float"),
    fn("comb", ["n", "k"], "math.comb(n, k) -> int"),
    { name: "inf", kind: "constant", detail: "float", insertText: "inf" },
  ],
  collections: [
    fn("Counter", ["iterable"], "Counter(iterable)", "Dict subclass for counting hashable objects."),
    fn("defaultdict", ["default_factory"], "defaultdict(default_factory)", "Dict with a default value factory."),
    fn("deque", ["iterable"], "deque(iterable)", "Double-ended queue with O(1) append/pop on both ends."),
  ],
  heapq: [
    fn("heappush", ["heap", "item"], "heapq.heappush(heap, item)"),
    fn("heappop", ["heap"], "heapq.heappop(heap)"),
    fn("heapify", ["x"], "heapq.heapify(x)"),
    fn("nlargest", ["n", "iterable"], "heapq.nlargest(n, iterable)"),
    fn("nsmallest", ["n", "iterable"], "heapq.nsmallest(n, iterable)"),
  ],
  bisect: [
    fn("bisect_left", ["a", "x"], "bisect.bisect_left(a, x) -> int"),
    fn("bisect_right", ["a", "x"], "bisect.bisect_right(a, x) -> int"),
    fn("insort", ["a", "x"], "bisect.insort(a, x)"),
  ],
  itertools: [
    fn("accumulate", ["iterable"], "itertools.accumulate(iterable)"),
    fn("combinations", ["iterable", "r"], "itertools.combinations(iterable, r)"),
    fn("permutations", ["iterable", "r"], "itertools.permutations(iterable, r)"),
    fn("product", ["iter1", "iter2"], "itertools.product(*iterables)"),
    fn("groupby", ["iterable"], "itertools.groupby(iterable, key=None)"),
  ],
  sys: [
    { name: "stdin", kind: "variable", detail: "TextIO", insertText: "stdin" },
    { name: "stdout", kind: "variable", detail: "TextIO", insertText: "stdout" },
    fn("setrecursionlimit", ["limit"], "sys.setrecursionlimit(limit)"),
  ],
  json: [
    fn("loads", ["s"], "json.loads(s)"),
    fn("dumps", ["obj"], "json.dumps(obj)"),
  ],
  re: [
    fn("search", ["pattern", "string"], "re.search(pattern, string)"),
    fn("match", ["pattern", "string"], "re.match(pattern, string)"),
    fn("findall", ["pattern", "string"], "re.findall(pattern, string)"),
    fn("sub", ["pattern", "repl", "string"], "re.sub(pattern, repl, string)"),
  ],
};

export const PYTHON_COMMON_METHODS: SymbolEntry[] = [
  // list / deque
  method("append", ["x"], "list.append(x)"),
  method("extend", ["iterable"], "list.extend(iterable)"),
  method("pop", [], "list.pop([i])"),
  method("insert", ["i", "x"], "list.insert(i, x)"),
  method("remove", ["x"], "list.remove(x)"),
  method("sort", [], "list.sort(*, key=None, reverse=False)"),
  method("reverse", [], "list.reverse()"),
  method("copy", [], "copy()"),
  method("clear", [], "clear()"),
  method("count", ["x"], "count(x) -> int"),
  method("index", ["x"], "index(x) -> int"),
  // str
  method("split", ["sep"], "str.split(sep=None) -> list[str]"),
  method("join", ["iterable"], "str.join(iterable) -> str"),
  method("strip", [], "str.strip([chars]) -> str"),
  method("lstrip", [], "str.lstrip([chars]) -> str"),
  method("rstrip", [], "str.rstrip([chars]) -> str"),
  method("replace", ["old", "new"], "str.replace(old, new) -> str"),
  method("lower", [], "str.lower() -> str"),
  method("upper", [], "str.upper() -> str"),
  method("startswith", ["prefix"], "str.startswith(prefix) -> bool"),
  method("endswith", ["suffix"], "str.endswith(suffix) -> bool"),
  method("find", ["sub"], "str.find(sub) -> int"),
  method("isdigit", [], "str.isdigit() -> bool"),
  method("isalpha", [], "str.isalpha() -> bool"),
  // dict / set
  method("get", ["key", "default"], "dict.get(key, default=None)"),
  method("items", [], "dict.items()"),
  method("keys", [], "dict.keys()"),
  method("values", [], "dict.values()"),
  method("update", ["other"], "dict.update(other)"),
  method("setdefault", ["key", "default"], "dict.setdefault(key, default=None)"),
  method("add", ["elem"], "set.add(elem)"),
  method("discard", ["elem"], "set.discard(elem)"),
];

export function parsePythonLocalSymbols(source: string): {
  functions: SymbolEntry[];
  methods: SymbolEntry[];
} {
  const functions: SymbolEntry[] = [];
  const methods: SymbolEntry[] = [];
  const seen = new Set<string>();

  const defRegex = /^([ \t]*)def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)(?:\s*->\s*([^:]+))?:/gm;
  let m: RegExpExecArray | null;
  while ((m = defRegex.exec(source)) !== null) {
    const indent = m[1];
    const name = m[2];
    const rawParams = m[3].trim();
    const ret = m[4]?.trim();
    const params = rawParams
      ? rawParams
          .split(",")
          .map((p) => p.trim())
          .filter((p) => p && p !== "self" && p !== "cls")
      : [];
    const detail = ret ? `def ${name}(${rawParams}) -> ${ret}` : `def ${name}(${rawParams})`;

    if (indent.length > 0 && rawParams.startsWith("self")) {
      if (!seen.has(`m:${name}`)) {
        seen.add(`m:${name}`);
        methods.push(method(name, params, detail, "Method in current file"));
      }
    } else if (!seen.has(`f:${name}`)) {
      seen.add(`f:${name}`);
      functions.push(fn(name, params, detail, "Function in current file"));
    }
  }

  return { functions, methods };
}

// ---------------------------------------------------------------------------
// C++
// ---------------------------------------------------------------------------

export const CPP_STL_FUNCTIONS: SymbolEntry[] = [
  fn("sort", ["first", "last"], "std::sort(first, last[, comp])"),
  fn("stable_sort", ["first", "last"], "std::stable_sort(first, last[, comp])"),
  fn("reverse", ["first", "last"], "std::reverse(first, last)"),
  fn("lower_bound", ["first", "last", "val"], "std::lower_bound(first, last, val)"),
  fn("upper_bound", ["first", "last", "val"], "std::upper_bound(first, last, val)"),
  fn("binary_search", ["first", "last", "val"], "std::binary_search(first, last, val)"),
  fn("min", ["a", "b"], "std::min(a, b)"),
  fn("max", ["a", "b"], "std::max(a, b)"),
  fn("swap", ["a", "b"], "std::swap(a, b)"),
  fn("make_pair", ["a", "b"], "std::make_pair(a, b)"),
  fn("accumulate", ["first", "last", "init"], "std::accumulate(first, last, init)"),
  fn("fill", ["first", "last", "val"], "std::fill(first, last, val)"),
  fn("getline", ["is", "str"], "std::getline(cin, str)"),
  fn("gcd", ["a", "b"], "std::gcd(a, b)"),
  fn("lcm", ["a", "b"], "std::lcm(a, b)"),
  fn("to_string", ["val"], "std::to_string(val)"),
  fn("stoi", ["str"], "std::stoi(str)"),
  fn("stoll", ["str"], "std::stoll(str)"),
];

export const CPP_CONTAINER_METHODS: SymbolEntry[] = [
  method("push_back", ["val"], "push_back(const T& val)"),
  method("emplace_back", ["args"], "emplace_back(Args&&... args)"),
  method("pop_back", [], "pop_back()"),
  method("push", ["val"], "push(const T& val)"),
  method("pop", [], "pop()"),
  method("top", [], "top()"),
  method("front", [], "front()"),
  method("back", [], "back()"),
  method("size", [], "size() -> size_t"),
  method("empty", [], "empty() -> bool"),
  method("clear", [], "clear()"),
  method("resize", ["n"], "resize(n[, val])"),
  method("reserve", ["n"], "reserve(n)"),
  method("begin", [], "begin()"),
  method("end", [], "end()"),
  method("rbegin", [], "rbegin()"),
  method("rend", [], "rend()"),
  method("find", ["key"], "find(key)"),
  method("count", ["key"], "count(key)"),
  method("contains", ["key"], "contains(key) (C++20)"),
  method("insert", ["val"], "insert(val)"),
  method("erase", ["key"], "erase(pos_or_key)"),
  method("substr", ["pos", "len"], "string::substr(pos, len)"),
  method("length", [], "string::length()"),
  method("c_str", [], "string::c_str()"),
];

export function parseCppLocalFunctions(source: string): SymbolEntry[] {
  const entries: SymbolEntry[] = [];
  const seen = new Set<string>();
  const regex =
    /^\s*(?:inline\s+|static\s+|constexpr\s+)*[\w:<>*&\s]+\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*(?:const\s*)?\{/gm;
  const ignore = new Set(["main", "if", "for", "while", "switch", "catch"]);
  let m: RegExpExecArray | null;
  while ((m = regex.exec(source)) !== null) {
    const name = m[1];
    if (ignore.has(name) || seen.has(name)) continue;
    seen.add(name);
    const params = m[2]
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    entries.push(fn(name, params, `${name}(${m[2].trim()})`, "Function in current file"));
  }
  return entries;
}

// ---------------------------------------------------------------------------
// Rust
// ---------------------------------------------------------------------------

export const RUST_COMMON_METHODS: SymbolEntry[] = [
  method("push", ["value"], "Vec::push(&mut self, value: T)"),
  method("pop", [], "Vec::pop(&mut self) -> Option<T>"),
  method("len", [], "len(&self) -> usize"),
  method("is_empty", [], "is_empty(&self) -> bool"),
  method("iter", [], "iter(&self) -> Iter<'_, T>"),
  method("into_iter", [], "into_iter(self) -> IntoIter<T>"),
  method("iter_mut", [], "iter_mut(&mut self) -> IterMut<'_, T>"),
  method("map", ["f"], "Iterator::map(self, f)"),
  method("filter", ["predicate"], "Iterator::filter(self, predicate)"),
  method("collect", [], "Iterator::collect::<B>(self) -> B"),
  method("fold", ["init", "f"], "Iterator::fold(self, init, f)"),
  method("enumerate", [], "Iterator::enumerate(self)"),
  method("zip", ["other"], "Iterator::zip(self, other)"),
  method("cloned", [], "Iterator::cloned(self)"),
  method("copied", [], "Iterator::copied(self)"),
  method("unwrap", [], "unwrap(self) -> T"),
  method("unwrap_or", ["default"], "unwrap_or(self, default: T) -> T"),
  method("unwrap_or_else", ["f"], "unwrap_or_else(self, f)"),
  method("expect", ["msg"], "expect(self, msg: &str) -> T"),
  method("ok_or", ["err"], "Option::ok_or(self, err) -> Result<T, E>"),
  method("clone", [], "Clone::clone(&self) -> Self"),
  method("to_string", [], "ToString::to_string(&self) -> String"),
  method("trim", [], "str::trim(&self) -> &str"),
  method("split", ["pat"], "str::split(&self, pat)"),
  method("split_whitespace", [], "str::split_whitespace(&self)"),
  method("lines", [], "str::lines(&self)"),
  method("chars", [], "str::chars(&self)"),
  method("parse", [], "str::parse::<F>(&self) -> Result<F, _>"),
  method("contains", ["x"], "contains(&self, x) -> bool"),
  method("insert", ["k", "v"], "insert(&mut self, k, v)"),
  method("get", ["k"], "get(&self, k) -> Option<&V>"),
  method("entry", ["k"], "HashMap::entry(&mut self, k)"),
  method("or_insert", ["default"], "Entry::or_insert(self, default)"),
  method("sort", [], "slice::sort(&mut self)"),
  method("sort_by", ["compare"], "slice::sort_by(&mut self, compare)"),
  method("reverse", [], "slice::reverse(&mut self)"),
];

export function parseRustLocalSymbols(source: string): {
  functions: SymbolEntry[];
  methods: SymbolEntry[];
} {
  const functions: SymbolEntry[] = [];
  const methods: SymbolEntry[] = [];
  const seen = new Set<string>();
  const regex = /\bfn\s+([A-Za-z_]\w*)(?:<[^>]+>)?\s*\(([^)]*)\)(?:\s*->\s*([^{]+))?/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(source)) !== null) {
    const name = m[1];
    if (name === "main" || seen.has(name)) continue;
    seen.add(name);
    const rawParams = m[2].trim();
    const ret = m[3]?.trim();
    const isMethod = /^&?(?:mut\s+)?self\b/.test(rawParams);
    const params = rawParams
      .split(",")
      .map((p) => p.trim())
      .filter((p) => p && !/^&?(?:mut\s+)?self\b/.test(p));
    const detail = ret ? `fn ${name}(${rawParams}) -> ${ret}` : `fn ${name}(${rawParams})`;
    if (isMethod) {
      methods.push(method(name, params, detail, "Method in current file"));
    } else {
      functions.push(fn(name, params, detail, "Function in current file"));
    }
  }
  return { functions, methods };
}

// ---------------------------------------------------------------------------
// SQL
// ---------------------------------------------------------------------------

export const SQL_COMPLETIONS: SymbolEntry[] = [
  // Clauses & keywords
  ...[
    "SELECT",
    "DISTINCT",
    "FROM",
    "WHERE",
    "AND",
    "OR",
    "NOT",
    "IN",
    "BETWEEN",
    "LIKE",
    "IS NULL",
    "IS NOT NULL",
    "JOIN",
    "INNER JOIN",
    "LEFT JOIN",
    "RIGHT JOIN",
    "FULL OUTER JOIN",
    "CROSS JOIN",
    "ON",
    "GROUP BY",
    "HAVING",
    "ORDER BY",
    "ASC",
    "DESC",
    "LIMIT",
    "OFFSET",
    "UNION",
    "UNION ALL",
    "WITH",
    "AS",
    "CASE WHEN",
    "OVER",
    "PARTITION BY",
    "INSERT INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE FROM",
    "CREATE TABLE",
  ].map(
    (kw): SymbolEntry => ({
      name: kw,
      kind: "keyword",
      detail: "SQL keyword",
      insertText: kw,
    })
  ),
  // Aggregate, scalar & window functions
  fn("COUNT", ["expr"], "COUNT(expr) -> int", "Count non-NULL rows."),
  fn("SUM", ["expr"], "SUM(expr)", "Sum numeric values."),
  fn("AVG", ["expr"], "AVG(expr)", "Average of numeric values."),
  fn("MIN", ["expr"], "MIN(expr)", "Minimum value."),
  fn("MAX", ["expr"], "MAX(expr)", "Maximum value."),
  fn("COALESCE", ["a", "b"], "COALESCE(val1, val2, ...)", "Return the first non-NULL argument."),
  fn("NULLIF", ["a", "b"], "NULLIF(a, b)", "Return NULL if a equals b, otherwise a."),
  fn("CAST", ["expr"], "CAST(expr AS type)", "Convert expression to another data type."),
  fn("ROW_NUMBER", [], "ROW_NUMBER() OVER (...)", "Sequential integer per partition."),
  fn("RANK", [], "RANK() OVER (...)", "Rank with gaps on ties."),
  fn("DENSE_RANK", [], "DENSE_RANK() OVER (...)", "Rank without gaps on ties."),
  fn("LAG", ["expr"], "LAG(expr, offset) OVER (...)", "Value from a preceding row."),
  fn("LEAD", ["expr"], "LEAD(expr, offset) OVER (...)", "Value from a following row."),
  fn("LOWER", ["s"], "LOWER(s) -> text"),
  fn("UPPER", ["s"], "UPPER(s) -> text"),
  fn("LENGTH", ["s"], "LENGTH(s) -> int"),
  fn("TRIM", ["s"], "TRIM(s) -> text"),
  fn("SUBSTR", ["s", "start", "len"], "SUBSTR(s, start, len) -> text"),
  fn("ROUND", ["x", "digits"], "ROUND(x, digits)"),
  fn("ABS", ["x"], "ABS(x)"),
];
