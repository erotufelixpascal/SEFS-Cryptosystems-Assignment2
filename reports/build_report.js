// Builds the Group 6 SEFS report (IEEE style) as a Word file.  Run from this folder:
//   npm install        (first time only)
//   node build_report.js
// Figures are in figures/. Citations are written as [@key] and numbered in order of first use.

const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, AlignmentType,
  WidthType, BorderStyle, ShadingType, Footer, Header, PageNumber, ExternalHyperlink, LevelFormat,
  PageBreak, TabStopType, VerticalAlign, TableOfContents, Bookmark, InternalHyperlink, NumberFormat, SectionType,
} = require("docx");

const OUT = "Group 6 SEFS Report v1.docx"; // the one report; regenerate in place
const REPO = "https://github.com/erotufelixpascal/SEFS-Cryptosystems-Assignment2";
const FONT = "Times New Roman";
const BODY = 24; // 12 pt
const TEXT_W = 9026; // A4 width 11906 minus two 1-inch margins (DXA)

// ---------------------------------------------------------------- references
const REFS = {
  blaze: 'M. Blaze, "A cryptographic file system for UNIX," in *Proc. 1st ACM Conf. Computer and Communications Security (CCS)*, Fairfax, VA, USA, 1993, pp. 9–16.',
  halcrow: 'M. A. Halcrow, "eCryptfs: An enterprise-class encrypted filesystem for Linux," in *Proc. Linux Symp.*, Ottawa, ON, Canada, 2005, pp. 201–218.',
  plutus: 'M. Kallahalla, E. Riedel, R. Swaminathan, Q. Wang, and K. Fu, "Plutus: Scalable secure file sharing on untrusted storage," in *Proc. 2nd USENIX Conf. File and Storage Technologies (FAST)*, San Francisco, CA, USA, 2003, pp. 29–42.',
  sirius: 'E.-J. Goh, H. Shacham, N. Modadugu, and D. Boneh, "SiRiUS: Securing remote untrusted storage," in *Proc. Network and Distributed System Security Symp. (NDSS)*, San Diego, CA, USA, 2003.',
  bn2000: 'M. Bellare and C. Namprempre, "Authenticated encryption: Relations among notions and analysis of the generic composition paradigm," in *Advances in Cryptology—ASIACRYPT 2000*, LNCS, vol. 1976. Berlin, Germany: Springer, 2000, pp. 531–545.',
  lazar: 'D. Lazar, H. Chen, X. Wang, and N. Zeldovich, "Why does cryptographic software fail? A case study and open problems," in *Proc. 5th Asia-Pacific Workshop on Systems (APSys)*, Beijing, China, 2014, doi: 10.1145/2637166.2637237.',
  schafer: 'M. Schäfer, S. Nadi, A. Eghbali, and F. Tip, "An empirical evaluation of using large language models for automated unit test generation," *IEEE Trans. Softw. Eng.*, vol. 50, no. 1, pp. 85–105, Jan. 2024.',
  yuan: 'Z. Yuan *et al.*, "Evaluating and improving ChatGPT for unit test generation," *Proc. ACM Softw. Eng.*, vol. 1, no. FSE, Art. no. 76, Jul. 2024.',
  fips197: 'National Institute of Standards and Technology, "Advanced Encryption Standard (AES)," FIPS PUB 197, Nov. 2001.',
  sp80038a: 'M. Dworkin, "Recommendation for block cipher modes of operation: Methods and techniques," NIST Special Publication 800-38A, Dec. 2001.',
  rfc2104: 'H. Krawczyk, M. Bellare, and R. Canetti, "HMAC: Keyed-hashing for message authentication," IETF RFC 2104, Feb. 1997.',
  fips180: 'National Institute of Standards and Technology, "Secure Hash Standard (SHS)," FIPS PUB 180-4, Aug. 2015.',
  rfc8018: 'K. Moriarty, B. Kaliski, and A. Rusch, "PKCS #5: Password-based cryptography specification version 2.1," IETF RFC 8018, Jan. 2017.',
  sp80063b: 'P. A. Grassi *et al.*, "Digital identity guidelines: Authentication and lifecycle management," NIST Special Publication 800-63B, Jun. 2017.',
  pacheco: 'C. Pacheco, S. K. Lahiri, M. D. Ernst, and T. Ball, "Feedback-directed random test generation," in *Proc. 29th Int. Conf. Software Engineering (ICSE)*, Minneapolis, MN, USA, 2007, pp. 75–84.',
  evosuite: 'G. Fraser and A. Arcuri, "EvoSuite: Automatic test suite generation for object-oriented software," in *Proc. 19th ACM SIGSOFT Symp. and 13th European Conf. Foundations of Software Engineering (ESEC/FSE)*, Szeged, Hungary, 2011, pp. 416–419.',
  fraser15: 'G. Fraser, M. Staats, P. McMinn, A. Arcuri, and F. Padberg, "Does automated unit test generation really help software testers? A controlled empirical study," *ACM Trans. Softw. Eng. Methodol.*, vol. 24, no. 4, Art. no. 23, 2015, doi: 10.1145/2699688.',
  codamosa: 'C. Lemieux, J. P. Inala, S. K. Lahiri, and S. Sen, "CodaMosa: Escaping coverage plateaus in test generation with pre-trained large language models," in *Proc. 45th Int. Conf. Software Engineering (ICSE)*, Melbourne, Australia, 2023, pp. 919–931.',
  demillo: 'R. A. DeMillo, R. J. Lipton, and F. G. Sayward, "Hints on test data selection: Help for the practicing programmer," *Computer*, vol. 11, no. 4, pp. 34–41, Apr. 1978.',
  jia: 'Y. Jia and M. Harman, "An analysis and survey of the development of mutation testing," *IEEE Trans. Softw. Eng.*, vol. 37, no. 5, pp. 649–678, Sep.–Oct. 2011.',
  andrews: 'J. H. Andrews, L. C. Briand, and Y. Labiche, "Is mutation an appropriate tool for testing experiments?" in *Proc. 27th Int. Conf. Software Engineering (ICSE)*, St. Louis, MO, USA, 2005, pp. 402–411.',
  just: 'R. Just, D. Jalali, L. Inozemtseva, M. D. Ernst, R. Holmes, and G. Fraser, "Are mutants a valid substitute for real faults in software testing?" in *Proc. 22nd ACM SIGSOFT Int. Symp. Foundations of Software Engineering (FSE)*, Hong Kong, China, 2014, pp. 654–665.',
  inozemtseva: 'L. Inozemtseva and R. Holmes, "Coverage is not strongly correlated with test suite effectiveness," in *Proc. 36th Int. Conf. Software Engineering (ICSE)*, Hyderabad, India, 2014, pp. 435–445.',
  wycheproof: 'Google, "Project Wycheproof," GitHub repository. [Online]. Available: https://github.com/google/wycheproof',
  pyca: 'Python Cryptographic Authority, "cryptography." [Online]. Available: https://cryptography.io',
  pytest: 'H. Krekel *et al.*, "pytest." [Online]. Available: https://pytest.org',
  coverage: 'N. Batchelder *et al.*, "Coverage.py." [Online]. Available: https://coverage.readthedocs.io',
  wilson: 'E. B. Wilson, "Probable inference, the law of succession, and statistical inference," *J. Amer. Statist. Assoc.*, vol. 22, no. 158, pp. 209–212, 1927.',
  mcnemar: 'Q. McNemar, "Note on the sampling error of the difference between correlated proportions or percentages," *Psychometrika*, vol. 12, no. 2, pp. 153–157, 1947.',
  efron: 'B. Efron, "Bootstrap methods: Another look at the jackknife," *Ann. Statist.*, vol. 7, no. 1, pp. 1–26, 1979.',
  repo: `P. F. Erotu and D. Odong, "SEFS-Cryptosystems-Assignment2," GitHub repository, 2026. [Online]. Available: ${REPO}`,
};
const refOrder = [];
function citeNums(keys) {
  return keys.map((k) => {
    if (!REFS[k]) throw new Error("unknown reference " + k);
    if (!refOrder.includes(k)) refOrder.push(k);
    return refOrder.indexOf(k) + 1;
  });
}

// ---------------------------------------------------------------- content model
// Blocks are collected first so figure and table numbers are known before text is rendered.
const blocks = [];
const H1 = (t) => blocks.push({ k: "h1", t });
const H2 = (t) => blocks.push({ k: "h2", t });
const H3 = (t) => blocks.push({ k: "h3", t });
const P = (t, o = {}) => blocks.push({ k: "p", t, o });
const UL = (items) => blocks.push({ k: "ul", items });
const OL = (items) => blocks.push({ k: "ol", items });
const FIG = (id, file, caption, w = 6.0) => blocks.push({ k: "fig", id, file, caption, w });
const TAB = (id, caption, head, rows, widths, o = {}) => blocks.push({ k: "tab", id, caption, head, rows, widths, o });
const CODE = (lines) => blocks.push({ k: "code", lines });
const BREAK = () => blocks.push({ k: "break" });

// ================================================================= TEXT
// ---------- I. Introduction
H1("Introduction");
H2("Background and Motivation");
P("Data at rest is exposed whenever storage leaves its owner's control: a stolen laptop, a shared server, a backup copied to the wrong place. Encrypting at the file-system level protects every file without asking each application to manage keys, an idea that goes back to Blaze's Cryptographic File System and is used today in stacked file systems such as eCryptfs [@blaze, @halcrow]. Confidentiality alone is not enough, however. A stream-like mode such as AES in counter (CTR) mode is malleable: flipping one ciphertext bit flips exactly the same plaintext bit, so an attacker who cannot read a file can still change it in a controlled way. A secure design must therefore also authenticate what it stores and refuse to return data that has been altered [@bn2000].");
P("A correct design on paper does not guarantee a correct system. In an analysis of 269 vulnerabilities tagged as cryptographic issues, Lazar *et al.* found that most arose not in cryptographic libraries but in the applications that use them [@lazar]. The same pattern appears at small scale in any implementation of an encrypted file system: a digest compared with itself instead of with the stored value, a chunk-size check that is off by one, or an ownership check that is skipped on one code path. Each of these silently removes a security guarantee while ordinary use still appears to work. Such faults are found only by tests that probe the right boundaries and the right failure cases.");
P("Writing such tests is slow, and the people asked to write them are not always experienced testers. Large language model (LLM) assistants can now propose unit tests in seconds [@schafer, @yuan], but the published evidence measures mostly whether generated tests compile, pass and raise code coverage. Whether an AI assistant helps a person find more *real defects* than that person would find alone in the same time, and whether this holds for security-critical code, is much less clear.");
H2("Problem Statement");
P("This project had two linked problems. The first was to build a Secure Encrypted File System (SEFS) in Python that meets the assignment specification: authenticated users, encrypted and chunked file storage, integrity checking of every chunk and of the file metadata, and a byte-exact format that another group's implementation can read. The second was to test that system well, and to measure, under controlled conditions, whether AI-assisted test generation finds more implementation defects than manually designed tests when both are given the same fixed time budget.");
H2("Objectives");
OL([
  "Implement user registration, login, password change and deletion with salted, slow password hashing (Part 1).",
  "Implement a simplified SEFS in which each file fits in one encrypted, authenticated chunk (Part 2).",
  "Implement the full SEFS with files of any size stored as linked chains of chunks, including safe partial writes and tamper detection (Part 3).",
  "Demonstrate interoperability by exchanging encrypted files with another group's implementation (Part 4).",
  "Design and run a controlled experiment comparing AI-assisted and manual test generation on the finished system, measuring coverage, valid defects found, false-positive test failures and time, and keeping a full AI prompt and review log (extension).",
]);
H2("Research Question and Hypotheses");
P("**Research question.** Does AI-assisted test generation find more implementation defects than manually designed tests under a fixed time budget?");
P("**H0:** the AI-assisted and manual test suites detect the same proportion of seeded implementation faults. **H1:** the proportions differ. The test is two-sided at α = 0.05.");
H2("Contributions");
UL([
  "A complete pure-Python SEFS (Parts 1–3) with a documented byte-level on-disk format; all 52 recorded demonstration checks behaved as specified.",
  "A reproducible controlled evaluation: code frozen at a tagged release, 20 seeded faults hidden from every test author, an isolated AI workspace, a manual arm completed before any AI output existed, and paired statistics.",
  "An AI-assisted regression test suite of 132 reviewed test functions (340 test cases) covering authentication, encryption round trips, chunk boundaries and tamper handling.",
  "Measured evidence that, in this setting, the AI-assisted suite detected significantly more faults (70% against 25%) in less tester time, together with an analysis of the six faults that no suite detected.",
  "Tooling for Part 4 that builds an interoperability package and checks a partner group's package automatically.",
]);
P(`All code, tests, logs and analysis are public at ${REPO}`, { noJustify: true });
P("[@repo].", { noIndent: true });
H2("Organization of the Report");
P("Section 2 reviews related work on cryptographic file systems, authenticated encryption, automated and LLM-based test generation, and the measurement of test effectiveness, and identifies the research gap. Section 3 describes the methodology for building the system and running the experiment. Section 4 presents the design and implementation of SEFS. Section 5 reports the measured results, Section 6 discusses them together with the limitations of the solution and the study, and Section 7 concludes and outlines future work.");

// ---------- II. Related work
H1("Related Work");
H2("Cryptographic File Systems");
P("Blaze's Cryptographic File System (CFS) placed encryption in a user-level file server, so that files were stored encrypted under a key derived from a user passphrase and decrypted transparently on access [@blaze]. eCryptfs moved the idea into the Linux kernel as a stacked file system that stores the cryptographic metadata of each file in a header alongside its encrypted contents [@halcrow]. Systems built for untrusted shared storage, such as Plutus and SiRiUS, separate encrypted file data from separately protected metadata and use per-file keys and integrity hashes so that a storage server can neither read nor undetectably modify files [@plutus, @sirius].");
P("SEFS follows the same structural pattern at teaching scale: file contents live in encrypted chunks, each with its own key; an encrypted meta file records the chunk keys and integrity tags; and a Master File List records a digest of every meta file. The contribution of this project is not a new file-system design but a careful implementation of a specified one, and an evaluation of how well it can be tested.");
H2("Authenticated Encryption and Password Storage");
P("The Advanced Encryption Standard (AES) [@fips197] in counter mode [@sp80038a] turns a block cipher into a stream cipher: each block of plaintext is XORed with the encryption of a counter derived from an initialization vector (IV). CTR mode needs no padding and allows any byte to be reached directly, but it has two well-known weaknesses. Reusing a key and IV reuses the keystream, so the XOR of two ciphertexts equals the XOR of their plaintexts; and the mode provides no integrity at all. Bellare and Namprempre showed that the generic composition *encrypt-then-MAC*, in which a message authentication code is computed over the ciphertext and checked before decryption, yields secure authenticated encryption [@bn2000]. HMAC [@rfc2104] instantiated with SHA-256 [@fips180] is the standard choice of MAC.");
P("Passwords must never be stored in a recoverable form. PBKDF2 [@rfc8018] derives a hash from the password, a per-user random salt and an iteration count; the salt defeats precomputed tables and the iterations slow down guessing. NIST guidance requires salted, iterated one-way derivation for stored verifiers [@sp80063b]. Comparisons of secret values should also run in constant time, so that response timing does not reveal how many bytes matched.");
H2("Automated Test Generation");
P("Before LLMs, automated unit test generation was dominated by random and search-based tools. Randoop builds call sequences at random and uses feedback from execution to extend only those that behave legally [@pacheco]. EvoSuite uses a genetic algorithm to evolve whole test suites towards coverage goals [@evosuite]. The most relevant prior study for this project is the controlled experiment by Fraser *et al.*, in which 97 participants tested Java classes either by hand or with EvoSuite's help [@fraser15]. Tool support increased code coverage substantially, but participants did not find measurably more faults. That result predates LLMs, and the tool generated inputs and observed behaviour rather than reading a specification.");
H2("LLM-Based Test Generation");
P("LLMs changed what a generator can do: they read natural-language documentation and write tests with meaningful assertions. CodaMosa combined search-based generation with an LLM, asking the model for new test cases when the search stopped improving coverage [@codamosa]. Schäfer *et al.* built TestPilot, which generates unit tests for the functions of JavaScript npm packages, and evaluated it chiefly by coverage and by how many generated tests pass [@schafer]. Yuan *et al.* studied ChatGPT for unit test generation and found that the generated tests suffered from correctness problems, mostly wrong assertions, although passing tests were close to manually written ones in coverage and readability; their ChatTester refines tests iteratively [@yuan]. Across these studies the dominant metrics are coverage, compilation and pass rates. Fault detection, comparison with human testers under equal time, and the human effort of reviewing generated tests are reported much less often.");
H2("Measuring Test Effectiveness");
P("Mutation testing evaluates a test suite by inserting small faults into a program and counting how many the suite detects [@demillo, @jia]. Its validity as a stand-in for real defects has been examined directly: Andrews *et al.* found that mutation-based results were representative of real faults [@andrews], and Just *et al.* found a significant correlation between detecting mutants and detecting real faults [@just]. Code coverage, by contrast, is a weaker proxy: once suite size is controlled, coverage is not strongly correlated with fault detection [@inozemtseva]. This project therefore uses detection of seeded faults as its primary outcome and reports coverage as a secondary measure.");
H2("Testing Cryptographic Software");
P("Testing of cryptographic code has concentrated on primitives. Project Wycheproof, for example, provides test vectors that check cryptographic libraries against known attacks and edge cases [@wycheproof]. Such vectors confirm that AES or HMAC is computed correctly, but say nothing about whether a file system checks the HMAC before decrypting, rejects a chunk of the wrong length, or verifies that chunk sizes add up to the file size. Given that most cryptographic failures occur in the code that *uses* primitives [@lazar], tests at the level of the whole system are where the remaining risk lies.");
H2("Research Gap");
P("Table {tab:gap} summarizes the gaps identified above and how this project addresses each one.");
TAB("gap", "Research Gaps and How This Project Addresses Them",
  ["Gap in the literature", "How this project addresses it"],
  [
    ["LLM test-generation studies use general-purpose code, rarely security or cryptographic systems", "The system under test is a cryptographic file system; tests target authentication, round trips, chunk boundaries and tamper handling"],
    ["Few controlled comparisons of AI-assisted and human testing under equal time; the main human study predates LLMs", "Same tester, specification and frozen code; 120-minute budget per arm; manual arm completed before any AI output existed"],
    ["Results reported as coverage or pass rate rather than defects found", "Primary outcome is detection of 20 hidden seeded faults; coverage is secondary; paired McNemar test"],
    ["False positives and human review effort rarely reported", "False-positive failures, tester minutes and a full AI prompt and review log are recorded"],
  ], [4300, 4726]);

// ---------- III. Methodology
H1("Methodology");
H2("Overall Approach");
P("The work was carried out in two phases, shown in Figure {fig:method}. In Phase A the system was built part by part from the specification, each part being verified by automated tests and a recorded demonstration before the next began. When Parts 1–3 were complete the code was frozen and tagged `sefs-v1.0`. In Phase B the controlled experiment was run against that frozen release.");
FIG("method", "d_method.png", "Methodology. Phase A builds, verifies and freezes the system; Phase B seeds hidden faults, runs the manual arm first and the AI-assisted arm second, then scores every suite against every fault and analyses the paired results.", 6.3);
H2("Development Method");
P("Requirements came from the assignment brief, which defines fourteen functions across Parts 1–3, and from the lecturer's technical clarifications. Eight points that the specification left open (Q1–Q8: the iteration count and hash length, the chunk name format, the HMAC input, the meta-file layout, whether the Master File List is encrypted, whether integrity is checked before decryption, and the username and password rules) were settled by the group and recorded, together with every format constant, in a single configuration module. The ninth open point (Q9) concerns the file exchange for Part 4.");
P("The implementation uses Python 3.12. AES-128-CTR comes from the `cryptography` package, which wraps OpenSSL [@pyca]; PBKDF2, HMAC, SHA-256 and the secure random number generator come from the Python standard library. Tests use pytest [@pytest] and coverage is measured with Coverage.py [@coverage]. Each part was developed incrementally: implement, add acceptance tests, then run a scripted demonstration whose every call and expected result was recorded in the project logs as both text and CSV. Git was used throughout, and the repository is public [@repo].");
H2("Experimental Design");
P("The experiment uses a paired design in which the unit of analysis is a seeded fault. Every test suite is run against every fault, so the arms are compared fault by fault on identical material. Table {tab:arms} lists the three arms. The fixed time budget was 120 minutes of tester time per arm. To prevent AI output from influencing the manual tests, the manual arm was completed and frozen before the AI arm began.");
TAB("arms", "Experimental Arms",
  ["Arm", "Who writes the tests", "Size", "Tester time"],
  [
    ["manual", "The tester, by hand, with no AI tools", "8 tests", "160 min (120 budget + 40 over)"],
    ["ai/run1", "An isolated AI agent proposes tests from five standard prompts; the tester reviews them", "132 functions, 340 cases", "50 min (45 review + 5 fix)"],
    ["manual_extended", "The tester, by hand, after the budget (more time, no AI)", "5 tests", "100 min"],
  ], [1700, 3700, 1700, 1926]);
P("The roles were separated. The fault author (Pascal Felix Erotu) wrote the seeded faults and the scoring tools; the tester (Daniel Odong) wrote the manual tests and reviewed the AI tests, and never saw the faults. The tester had no prior IT background, so the manual arm represents a beginner, which is a realistic situation for the many teams in which testing is assigned to whoever is available.");
H2("Evaluation Set: Seeded Faults");
P("The fault author wrote 20 faults, five in each of four areas, as small find-and-replace edits to the source code stored in TOML files. Each fault mimics a realistic implementation error, for example comparing a digest with itself, dropping the last byte of a block, or accepting a size field that is slightly too large. The faults were kept out of version control and out of the tester's and the AI's reach until scoring. Table {tab:faults} lists them. In the interest of transparency, fault M01 was written with AI assistance as a worked example, and the candidate locations for the faults were suggested by an AI assistant; the remaining 19 edits were written by the fault author.");
TAB("faults", "The 20 Seeded Faults", ["ID", "Area", "Sev.", "Fault introduced"], [
  ["M01", "Auth.", "Low", "Non-ASCII letters and digits accepted in usernames and passwords"],
  ["M02", "Auth.", "High", "Any password logs in: the typed password's hash is compared with itself"],
  ["M03", "Auth.", "High", "Password can be changed without knowing the old password"],
  ["M04", "Auth.", "Med.", "Deleting or changing a user also affects users whose names start the same"],
  ["M05", "Auth.", "High", "Ownership check skipped: any user can access another user's files"],
  ["M06", "Round trip", "Med.", "Reading returns one byte too few"],
  ["M07", "Round trip", "Med.", "Reading returns padding bytes after the real data"],
  ["M08", "Round trip", "Med.", "Decryption drops trailing newline characters"],
  ["M09", "Round trip", "Med.", "Writing text silently drops non-ASCII characters"],
  ["M10", "Round trip", "Med.", "file_size reports one byte less than the real size"],
  ["M11", "Chunks", "High", "Last byte of every 1,024-byte block dropped when splitting"],
  ["M12", "Chunks", "Med.", "Second-to-last chunk does not link to the last chunk"],
  ["M13", "Chunks", "Med.", "A short middle chunk or a wrong link is accepted"],
  ["M14", "Chunks", "Med.", "A size field of 1,025–1,076 is accepted"],
  ["M15", "Chunks", "Med.", "Old first chunk not deleted when a file is rewritten"],
  ["M16", "Tamper", "High", "Altered meta file never detected: digest compared with itself"],
  ["M17", "Tamper", "Med.", "Every multi-chunk file wrongly reported as tampered"],
  ["M18", "Tamper", "Med.", "Extra data in the chunks accepted and returned"],
  ["M19", "Tamper", "Med.", "A chunk file with bytes appended is accepted"],
  ["M20", "Tamper", "Low", "A change to the first padding byte is not detected"],
], [800, 1300, 800, 6126], { small: true });
H2("Manual Arm Protocol");
P("The tester worked only from the project documentation and the shared pytest fixtures in `tests/conftest.py`, which provide a fresh SEFS working folder and a registered user for each test. Because the tester had no programming background, each test file began with commented fill-in-the-blank examples showing the shape of a test, without giving away what to test. No AI tools of any kind were allowed. Each test that failed on the unchanged code was logged in a defect log and classified as a false positive (the test was wrong) or a real defect (the code was wrong). When the budget was spent the suite was frozen; five further tests written afterwards were kept as the separate `manual_extended` arm.");
H2("AI-Assisted Arm Protocol");
P("The AI arm was generated by a fresh Claude Opus 5.5 agent (model `claude-opus-5-5`) running in Claude Code, confined to an isolated workspace that contained only the same documentation the tester had used, the fixtures file, a rules file and the list of prompts. The agent could not see the source code, the seeded faults or the manual tests. The plan had been to use the claude.ai chat interface; the isolated agent was used instead because it guaranteed that nothing outside the workspace could leak into the prompts. The five standard prompts, sent in order, are summarized in Table {tab:prompts}; their full text is given in Appendix B. The tester then reviewed every proposed test in a 45-minute group walkthrough, deciding for each to accept, edit or reject it, and recorded the decisions in a review sheet. Generation took about 6.5 minutes of machine time, which is not counted as tester time.");
TAB("prompts", "Standard Prompts Used in the AI-Assisted Arm", ["ID", "Area", "What the prompt asked for"], [
  ["P-001", "Authentication", "Tests for the five Part 1 functions, including input-validation boundaries"],
  ["P-002", "Round trip", "Tests that every file function returns exactly the data stored, for empty, small and binary contents"],
  ["P-003", "Chunk boundaries", "Tests for sizes and positions around 0, 1,023, 1,024, 1,025, 2,047, 2,048 and 2,049 bytes, the chunk-count rule, appends and inserts"],
  ["P-004", "Tamper", "Tests for modified, missing, swapped and extra chunks, edited meta files and Master File List, and wrong owners or passwords"],
  ["P-005", "Any", "Review the tests so far against the specification, list untested rules and propose tests for them"],
], [900, 1700, 6426]);
H2("Scoring Procedure");
P("A scoring script (`tools/run_mutants.py`) evaluates one suite against all faults. For each fault it copies the source tree to a temporary folder, applies that fault's edit, runs the suite against the faulty copy and records the fault as *detected* if at least one test fails, or *missed* if all pass. The real source is never modified. Before scoring, each suite must pass completely on the unchanged code, so a failure can only be caused by the fault. A fault whose edit cannot be applied is reported as a build error and excluded; no build errors occurred, and all 20 faults were scored in every arm.");
H2("Measures");
P("Table {tab:measures} defines the measures, which follow the brief's list of coverage, valid defects discovered, false-positive test failures, time spent and an AI prompt and review log.");
TAB("measures", "Measures and Their Sources", ["Measure", "Definition", "Source"], [
  ["Faults detected", "Seeded faults for which at least one test fails (mutation score)", "tools/run_mutants.py"],
  ["Line and branch coverage", "Share of lines, and of branch outcomes, in src/sefs executed by the suite", "Coverage.py"],
  ["Real defects", "Failures on the unchanged code caused by a bug in SEFS", "logs/defect_log.csv"],
  ["False positives", "Failures on the unchanged code caused by a wrong test", "logs/defect_log.csv"],
  ["Tester time", "Minutes spent writing or reviewing tests (estimated)", "logs/time_log.csv"],
  ["AI prompt and review log", "Each prompt, tests proposed, accepted, edited, rejected, reasons, review minutes", "logs/ai_prompt_log.csv, logs/ai_review_sheet.csv"],
], [2000, 4626, 2400], { small: true });
H2("Statistical Analysis");
P("Detection rates are reported with 95% Wilson score intervals [@wilson]. Because both arms are scored on the same faults, the comparison uses McNemar's exact test [@mcnemar], which considers only the discordant faults (caught by one arm and missed by the other) and tests whether they split evenly, using the exact two-sided binomial distribution. A 95% confidence interval for the difference in detection rates is obtained by a paired bootstrap [@efron]: the 20 faults are resampled with replacement 10,000 times (seed 2026) and the difference recomputed each time. The analysis script `analysis/analyze.py` produces every table and figure in Section 5 from the scoring output.");
H2("Interoperability Procedure");
P("Interoperability (Part 4) means that each group's code can use files created by the other group's code. The agreed procedure uses a throwaway master key shared only for the exchange, a test user, and six test files chosen to hit every chunk boundary: an empty file, 100 bytes, exactly 1,024 bytes, 1,025 bytes, 3,000 bytes, and 2,000 random bytes containing NUL, carriage-return, line-feed and Ctrl-Z bytes to expose text-mode bugs. Each side checks the other's package for login, a system health check, file sizes, byte-for-byte decryption and a read across the 1,024-byte boundary, and every check is logged.");

// ---------- IV. Design and implementation
H1("System Design and Implementation");
H2("Architecture");
P("SEFS is organized as a set of small modules, each with one responsibility (Figure {fig:arch}). The public functions live in `auth.py` (Part 1) and `fs.py` (Parts 2 and 3), which are exposed both as a Python package and through a command-line interface used for demonstrations and interoperability. Below them, `chunk.py` reads and writes a single encrypted chunk, `meta.py` handles meta files and the Master File List, `crypto.py` wraps the cryptographic primitives, `util.py` provides atomic writes and binary file input and output, and `config.py` holds every format constant. The package is about 1,040 lines of Python. Every public function returns 1 (OKAY) or −1 (ERROR), except `read_from_file`, which returns the bytes read or `None`, and `file_size`, which returns the size or −1. Table {tab:functions} lists the fourteen functions.");
FIG("arch", "d_arch.png", "Layered architecture of SEFS: interface, public functions, stored-object modules, primitives and utilities, and external libraries, with the files kept on disk. Arrows point from a module to the modules it uses.", 6.3);
TAB("functions", "The Fourteen SEFS Functions", ["Part", "Function", "Purpose"], [
  ["1", "register_user", "Create an account with a salted PBKDF2 hash"],
  ["1", "is_user_valid", "Report whether a username is registered"],
  ["1", "match_user", "Check a username and password"],
  ["1", "change_user_password", "Change a password; the old password is required"],
  ["1", "delete_user", "Remove an account; the password is required"],
  ["2–3", "create_file", "Create an empty SEFS file owned by the user"],
  ["2–3", "encrypt_file", "Encrypt a plaintext file from disk into SEFS"],
  ["2–3", "decrypt_file", "Verify a file completely, then write its plaintext out"],
  ["2–3", "read_from_file", "Return a range of bytes after verifying the file"],
  ["2–3", "write_to_file", "Insert bytes at a position; later content shifts forward"],
  ["2–3", "file_size", "Return the size of a file"],
  ["2–3", "file_integrity_check", "Verify the meta digest and every chunk tag and link"],
  ["2–3", "delete_file", "Delete a file's chunks, meta file and list entry"],
  ["2–3", "system_health_check", "Integrity-check every file in the Master File List"],
], [900, 2700, 5426], { small: true });
H2("Threat Model and Security Goals");
P("Figure {fig:context} shows the system context. The attacker is assumed to be able to read and modify any file in the SEFS working folder, for example by stealing the disk or as another user of a shared machine, but not to read the memory of a running SEFS process. Within this model SEFS aims at the three goals in Table {tab:cia}. The classic CIA triad's third element, availability, is supported only partly: crash-safe writes always keep the last good version of a file and the health check finds damage, but there are no backups, so a deleted chunk makes its file unreadable. Authentication is therefore listed in place of availability, as the assignment asks.");
FIG("context", "d_context.png", "System context and threat model: the trusted user and SEFS process, the untrusted working folder, and an attacker who can read and modify stored files.", 6.3);
TAB("cia", "Security Goals and How SEFS Meets Them", ["Goal", "Mechanism", "Demonstrated by"], [
  ["Confidentiality", "AES-128-CTR on every chunk and meta file; fresh random key and IV on every chunk write; chunk keys exist only inside the encrypted meta file; passwords stored only as salted PBKDF2 hashes", "Hex dump of a chunk shows no plaintext (Parts 2–3)"],
  ["Integrity", "HMAC-SHA256 on every chunk, checked before decrypting; SHA-256 of each meta file in the Master File List; chain checks on links, counts, sizes, start and end; atomic writes", "Flipped bits, swapped and missing chunks all return −1 (Parts 2–3)"],
  ["Authentication", "Password checked on every call with a constant-time comparison; ownership check so only the owner can read, write or delete; strict username and password rules", "Wrong password and another user's access both return −1 (Parts 1–2)"],
], [1600, 4926, 2500], { small: true });
P("Figure {fig:keys} shows which secret protects what. The master key and IV encrypt every meta file; each meta file holds the keys of its file's chunks; and each chunk key both encrypts its chunk and computes its HMAC. Passwords authenticate the user to the software but are not used to derive any encryption key, a point taken up in Section 6.");
FIG("keys", "d_keys.png", "Key hierarchy: the password only verifies the user; the master key protects meta files, which hold the per-chunk keys, and the Master File List holds a digest of each meta file.", 6.3);
H2("On-Disk Format");
P("All files are binary with line-feed line endings and live in the working folder. The format is documented byte by byte in the repository so that another group can implement it independently [@repo]; Figure {fig:datamodel} shows how the stored files relate.");
FIG("datamodel", "d_datamodel.png", "Data model of the stored files, their fields and their relationships.", 6.3);
H3("Password File");
P("One line per user: `username:salt_hex:hash_hex`, where the salt is 32 random bytes and the hash is PBKDF2-HMAC-SHA1 with 20,000 iterations and a 20-byte output, both written in lowercase hexadecimal.");
H3("Master Key");
P("Exactly 32 bytes: a 16-byte AES-128 key followed by a 16-byte IV.");
H3("Chunk Files");
P("Each chunk file is named by 32 random lowercase hexadecimal characters and is exactly 1,076 bytes long, laid out as in Figure {fig:chunkfmt}. Each chunk has its own random key, and a new key and IV are generated every time a chunk is written.");
FIG("chunkfmt", "d_chunk.png", "Layout of a 1,076-byte chunk file, showing which bytes are encrypted and what the HMAC covers.", 6.3);
P("The chunk's integrity tag is HMAC-SHA256 under the chunk key over all 1,076 bytes, that is the IV followed by the ciphertext. It is stored in the meta file rather than in the chunk, so an attacker who edits a chunk cannot also update its tag.");
H3("Meta Files");
P("For each SEFS file, `<name>.meta` holds, encrypted with AES-128-CTR under the master key and IV, the owner, the number of chunks, the file size, the names of the first and last chunks, and one line per chunk giving its name, key and HMAC in chain order.");
H3("Master File List");
P("A plaintext file with one line per SEFS file: its name and the SHA-256 of its meta file as stored on disk. Any change to a meta file changes this digest.");
H2("Part 1: User Authentication");
P("`register_user` validates the username (6–31 ASCII letters and digits) and password (9–31 characters from letters, digits and `@#$%&*()-+=`), draws a 32-byte salt from the operating system's secure random generator, computes the PBKDF2 hash and adds the line to the password file with an atomic write. `match_user` recomputes the hash with the stored salt and compares it with the stored hash in constant time. `change_user_password` and `delete_user` both require the current password, and match usernames exactly, never by prefix, before rewriting the file atomically.");
H2("Part 2: Simplified SEFS");
P("In Part 2 every file fit in one chunk. `encrypt_file` authenticates the user, reads the plaintext from disk, creates a chunk with a fresh key and IV, computes its HMAC, writes the meta file encrypted under the master key, and records the meta file's digest in the Master File List. Every read follows the same order of checks (Figure {fig:flow}): authenticate the user, check ownership, check the meta digest against the Master File List, decrypt the meta file and check its structure, verify each chunk's HMAC *before* decrypting it, and only then return data. Any failure returns −1 or `None`; no partial or unverified data is ever returned.");
FIG("flow", "d_flow.png", "The checks every file operation performs before it acts. Any failed check returns an error and no data.", 6.3);
H2("Part 3: Full Multi-Chunk SEFS");
P("Part 3 stores files of any size, up to a 64 MiB limit, as a linked chain of max (1, ceil(S/1024)) chunks for a file of S bytes (Figure {fig:chain}). On every read the chain is verified against the meta file: the chunk count must match the rule; the start and end names must equal the first and last chunk entries; every chunk except the last must be full (1,024 bytes) and must name the next chunk; the last chunk must say `NULL`; and the chunk sizes must add up to the file size.");
FIG("chain", "d_chain.png", "A 3,000-byte file stored as a chain of three chunks. The meta file holds each chunk\'s key and tag; the Master File List holds the meta file\'s digest.", 6.3);
P("`write_to_file` inserts bytes at a position, shifting later content forward (Figure {fig:insert}). The implementation verifies the whole file, builds the new plaintext, and stores it again as the minimum number of chunks with fresh keys and IVs. Every individual file is written atomically, by writing a temporary file, flushing it to disk and renaming it over the old one, so no file is ever half-written. The order of operations then limits the effect of a crash: the new chunks are written first, then the meta file, then its Master File List entry, and only then are the old chunks deleted. A crash before the meta file is replaced leaves the old version intact. In the short window between replacing the meta file and its Master File List entry, the stored digest no longer matches, so the file fails its integrity check: SEFS fails closed and returns no data rather than wrong data.");
FIG("insert", "d_write.png", "The six steps of write_to_file and the state a crash leaves at each point.", 6.3);
H2("Design Decisions");
P("Table {tab:decisions} summarizes the main cryptographic decisions and the reasons for them. Several engineering decisions support them: every file is opened in binary mode so that Windows never translates line endings; every write is atomic; every operation fails closed, returning an error rather than partial data; and every format constant is defined once in `config.py`, so that a format change for interoperability touches one place.");
TAB("decisions", "Cryptographic Choices and Why", ["Decision", "Reason"], [
  ["AES-128-CTR for chunks and meta files", "Required by the brief. No padding, so no padding-oracle attacks; any byte can be reached directly"],
  ["New random key and IV on every chunk write", "Reusing a CTR key and IV reuses the keystream, which leaks the XOR of two plaintexts"],
  ["Encrypt-then-MAC: HMAC-SHA256 over IV and ciphertext", "CTR provides secrecy but not integrity; a tag on the ciphertext lets tampering be rejected before decryption"],
  ["Chunk keys and tags kept in the encrypted meta file", "An attacker who edits a chunk cannot forge its tag; a chunk moved to another position fails under the wrong key"],
  ["SHA-256 digest of each meta file in the Master File List", "Detects edits to the meta file itself"],
  ["PBKDF2-HMAC-SHA1, 20,000 iterations, 32-byte salt", "Slows password guessing; per-user salts defeat precomputed tables"],
  ["Operating-system secure random generator for keys, IVs, salts and names", "Python's random module is predictable and unsafe for keys"],
], [3900, 5126], { small: true });
H2("Verification of the Implementation");
P("Three kinds of evidence were collected before the code was frozen. An acceptance suite of 18 tests exercises the specified behaviour of all fourteen functions. A set of known-answer format tests builds password, meta and chunk files by hand with plain `hashlib` and `cryptography` calls and checks that SEFS reads them, which pins the on-disk format independently of the implementation. Finally, a scripted demonstration of each part was run and logged call by call with its expected and actual result.");
H2("Interoperability Tooling");
P("For Part 4, a script (`tools/interop.py`) automates both directions of the exchange (Figure {fig:interop}). Its `outgoing` command creates a throwaway master key, registers the test user, encrypts the six test files, runs a health check and writes a manifest of sizes and SHA-256 hashes, a note for the partner describing the format and the checks, and a results template, all zipped into one package. Its `incoming` command runs every check against a partner's package with our code and appends one row per check to the interoperability log.");
FIG("interop", "d_interop.png", "Part 4: the two-way exchange with Group 3 and its status at the time of writing.", 6.0);

// ---------- V. Results
H1("Results");
H2("Implementation Verification");
P("Table {tab:verify} summarizes the verification of the implementation. Every recorded demonstration check behaved as specified, and every automated suite passed on the frozen release.");
TAB("verify", "Verification of the Implementation", ["Evidence", "Result"], [
  ["Part 1 demonstration (registration, login, password change, deletion, validation)", "13 / 13 checks as expected"],
  ["Part 2 demonstration (single-chunk files, reads, ownership, tampering)", "15 / 15 checks as expected"],
  ["Part 3 demonstration (multi-chunk files, inserts, boundary reads, tampering)", "24 / 24 checks as expected"],
  ["Acceptance and known-answer format tests", "18 / 18 passed"],
  ["AI-assisted regression suite on the unchanged code", "340 / 340 passed"],
], [6000, 3026], { small: true });
H2("Tampering Simulation");
P("Table {tab:tamper} lists the tampering attacks run against stored files and the check that detected each one. Every attack was detected. In the recorded Part 3 demonstration, three of them (flipping one bit in a chunk, swapping two chunks and deleting a chunk) were run live: the health check returned 1 before each attack and −1 after it.");
TAB("tamper", "Tampering Attacks and the Check That Detects Each", ["Attack on the stored files", "Detected by"], [
  ["Modify any byte of a chunk", "HMAC mismatch"],
  ["Delete a chunk file", "Chunk cannot be read; the file is reported as damaged"],
  ["Swap two chunk files", "Each chunk is checked under its own key, so both HMACs fail"],
  ["Edit a next-chunk link", "The link is inside the ciphertext, so the HMAC fails"],
  ["Add an extra chunk", "Chunk count must equal max(1, ceil(size / 1,024))"],
  ["Edit a meta file", "Its SHA-256 no longer matches the Master File List"],
  ["Change the start or end chunk name", "Must equal the first and last chunk entries"],
  ["Fake the size fields", "Chunk sizes must add up to the file size"],
], [4000, 5026], { small: true });
H2("Fault Detection");
P("Table {tab:summary} and Figure {fig:detection} give the main result. The AI-assisted suite detected 14 of the 20 seeded faults (70%), the manual suite 5 (25%) and the extended manual suite none.");
TAB("summary", "Results per Arm", ["Measure", "manual", "ai/run1", "manual_extended"], [
  ["Tests", "8", "340 (132 functions)", "5"],
  ["Seeded faults detected", "5 / 20 (25%)", "14 / 20 (70%)", "0 / 20 (0%)"],
  ["95% Wilson CI of detection rate", "11.2–46.9%", "48.1–85.5%", "0.0–16.1%"],
  ["Line coverage of src/sefs", "70.9%", "87.7%", "36.8%"],
  ["Branch coverage of src/sefs", "47.1%", "77.3%", "9.7%"],
  ["Real defects found in the unchanged code", "0", "0", "0"],
  ["False-positive test failures", "5", "1", "0"],
  ["Tester time (estimated)", "160 min", "50 min", "100 min"],
  ["Faults detected per tester hour", "1.88", "16.80", "0.00"],
], [3600, 1700, 2026, 1700], { small: true });
FIG("detection", "chart_detection.png", "Seeded faults detected by each arm, with 95% Wilson confidence intervals.", 5.6);
H2("Detection by Area");
P("Table {tab:area} and Figure {fig:area} break detection down by area. Since each area has five faults, one fault corresponds to 20 percentage points. The AI-assisted suite led in authentication (80% against 0%) and round trips (100% against 20%), matched the manual suite in chunk boundaries (60% each), and led narrowly in tamper handling (40% against 20%).");
TAB("area", "Faults Detected by Area", ["Area (5 faults each)", "manual", "ai/run1", "manual_extended"], [
  ["Authentication", "0%", "80%", "0%"],
  ["Round trip", "20%", "100%", "0%"],
  ["Chunk boundaries", "60%", "60%", "0%"],
  ["Tamper", "20%", "40%", "0%"],
], [3600, 1800, 1800, 1826], { small: true });
FIG("area", "chart_area.png", "Faults detected by area and arm.", 5.8);
H2("Per-Fault Results");
P("Figure {fig:heatmap} shows the outcome for every fault in every arm. Every fault detected by the manual suite (M07, M11, M12, M15 and M17) was also detected by the AI-assisted suite. Table {tab:contingency} gives the paired outcome used by the statistical test.");
FIG("heatmap", "chart_heatmap.png", "Outcome for each fault (columns) and arm (rows); green means detected.", 6.3);
TAB("contingency", "Paired Outcomes: AI-Assisted versus Manual", ["", "Manual detected", "Manual missed", "Total"], [
  ["AI-assisted detected", "5", "9", "14"],
  ["AI-assisted missed", "0", "6", "6"],
  ["Total", "5", "15", "20"],
], [3026, 2000, 2000, 2000], { small: true });
H2("Code Coverage");
P("Figure {fig:coverage} compares coverage. The AI-assisted suite executed 87.7% of the lines and 77.3% of the branch outcomes in `src/sefs`, against 70.9% and 47.1% for the manual suite. The extended manual suite reached only 36.8% and 9.7%, because none of its tests stored and read back a real file.");
FIG("coverage", "chart_coverage.png", "Line and branch coverage of the SEFS package by arm.", 5.6);
H2("False-Positive Test Failures");
P("Six test failures on the unchanged code were logged, all of them false positives: in each case the test, not the code, was wrong (Table {tab:fp}). No real defects were found in the frozen release by any suite.");
TAB("fp", "False-Positive Failures on the Unchanged Code", ["ID", "Arm", "What was wrong with the test", "Resolution"], [
  ["D-001", "manual", "Expected success registering the password Pass1, which is shorter than the specified 9 characters", "Short-password case removed"],
  ["D-002", "manual", "Used the file name test_file; only letters and digits are allowed", "Changed to expect rejection"],
  ["D-003", "manual", "Used the file name plaintext.txt; a dot is not allowed", "Changed to expect rejection"],
  ["D-004", "manual", "Called decrypt_file with three arguments instead of the specified four", "Call corrected"],
  ["D-005", "manual", "Picked a chunk file before storing any file, so the list was empty", "Store step added first"],
  ["D-006", "ai/run1", "Expected \"world\" from position 10 of \"hello SEFS world\"; position 10 is the space", "Expected value corrected"],
], [900, 1000, 4826, 2300], { small: true });
H2("Tester Time and Efficiency");
P("Figure {fig:time} compares tester time. The manual arm took an estimated 160 minutes, 40 minutes beyond the budget, and found 5 faults (1.9 per hour). The AI-assisted arm took 50 minutes of review, including 5 minutes to fix the one wrong test, and found 14 faults (16.8 per hour). The extended manual arm added 100 minutes and no detections. The sessions were not timed with a clock; the times are the tester's own estimates.");
FIG("time", "chart_time.png", "Tester minutes, faults detected and faults per tester hour.", 5.6);
H2("AI Prompt and Review Log");
P("Table {tab:review} summarizes the prompt and review log. Of 132 proposed test functions, 131 were accepted unchanged, one was edited (false positive D-006) and none was rejected. The review minutes are the 45-minute walkthrough shared among the prompts in proportion to the number of tests.");
TAB("review", "AI Prompt and Review Log", ["Prompt", "Area", "Proposed", "Accepted", "Edited", "Rejected", "Min."], [
  ["P-001", "Authentication", "36", "36", "0", "0", "12"],
  ["P-002", "Round trip", "18", "17", "1", "0", "11"],
  ["P-003", "Chunk boundaries", "20", "20", "0", "0", "7"],
  ["P-004", "Tamper", "33", "33", "0", "0", "11"],
  ["P-005", "Gap review", "25", "25", "0", "0", "9"],
  ["Total", "", "132", "131", "1", "0", "50"],
], [1100, 2200, 1150, 1150, 1100, 1150, 1176], { small: true });
H2("Statistical Tests");
P("Nine faults were detected only by the AI-assisted suite and none only by the manual suite. Under H0 the discordant faults would split evenly, and the exact two-sided McNemar probability of a 9–0 split is p = 0.0039. H0 is therefore rejected at α = 0.05. The difference in detection rates is +45 percentage points, with a 95% paired-bootstrap confidence interval of +25 to +65 points. For completeness, the extended manual arm compared with the manual arm gives a difference of −25 points (95% CI −45 to −5) with McNemar p = 0.0625, which is not significant; this comparison is of limited meaning because the extended tests were written to add to the manual suite, not to replace it.");
H2("Interoperability Status");
P("At the time of writing, Group 3 has been chosen as the partner and our package has been built. Running our own checker on a copy of the package passes all 8 checks; flipping a single bit in one chunk makes the health and decryption checks fail (6 of 8), which confirms that the checker detects mismatches. The exchange with Group 3 is pending, so interoperability in both directions is not yet confirmed.");

// ---------- VI. Discussion
H1("Discussion");
H2("Answering the Research Question");
P("In this experiment, AI-assisted test generation found significantly more seeded implementation defects than manually designed tests, and did so with less tester time. The AI-assisted suite caught every fault that the manual suite caught and nine more. The answer applies to the setting studied: one beginner tester, one AI run and twenty seeded faults in one system.");
H2("Where the AI Advantage Came From");
P("The AI suite's lead came from breadth. It systematically tried boundary lengths, unusual characters, wrong passwords and store-then-read-back checks, which is exactly what several faults required. Fault M02, which lets any password log in, is caught only by a test that tries a *wrong* password; the AI suite had such tests and the manual suite did not. Fault M06, which returns one byte too few, and fault M10, which under-reports the size by one, are caught only by tests that compare exact lengths. Fault M09, which drops non-ASCII characters, needs a test that writes such characters and reads them back. These tests are easy to write once thought of, but a beginner working from documentation rarely thinks of them; the AI, prompted area by area and then asked to review its own gaps, did. In chunk boundaries, the one area where the manual tests stored real multi-chunk files, the two suites performed the same.");
H2("Why More Manual Time Did Not Help");
P("The extended manual arm added 100 minutes and detected nothing. Its five tests checked that an invalid name is rejected, that a duplicate registration fails, that the *correct* password logs in, and that operations on missing files fail. All of these pass whether or not any of the faults is present: they test that obvious misuse is rejected, never that correct use gives correct results. Several of the original manual tests had also been \"fixed\" after false positives by changing their expectations so that they too only checked rejections. The problem was not time but the kind of test written, which supports the conclusion that the AI's advantage lay in the variety of its test ideas rather than in speed alone.");
H2("Coverage Is Not Detection");
P("The AI suite executed 88% of the lines yet missed six faults. This is consistent with the finding that coverage is only weakly related to fault detection once suite size is accounted for [@inozemtseva]. A line can be executed without the test checking the property that a fault breaks. Coverage is useful as a diagnostic, for example to show that the extended manual suite never reached the chunk code, but not as a measure of quality on its own.");
H2("Faults That Escaped Every Suite");
P("Six faults were missed by all three arms: M04 (deleting one user also deletes users whose names start the same), M13 (a short middle chunk or a wrong link is accepted), M14 (a size field of 1,025–1,076 is accepted), M18 (extra data in the chunks is returned), M19 (a chunk file with bytes appended is accepted) and M20 (a changed padding byte is not detected). Each requires a test that deliberately constructs a subtly wrong situation and checks the exact response: two users with overlapping names, or a chunk crafted with a valid tag but an invalid internal field. Constructing such a chunk requires knowledge of the chunk key, which a black-box test working only through the public functions cannot easily obtain. These faults mark where hand-crafted, white-box tamper tests would add the most value, whichever method is used to write the bulk of the suite.");
H2("The Role of Human Review");
P("One of the 132 AI tests was wrong: it expected the string \"world\" from position 10 of \"hello SEFS world\", where position 10 is the space. It was found only because a person checked the failing run against the specification. This matches the observation by Yuan *et al.* that wrong assertions are the main correctness problem of LLM-generated tests [@yuan]. With a false-positive rate of under 1% the review was quick, but without it the suite would have reported a non-existent bug in correct code. Review is a necessary part of the method, not an optional extra.");
H2("Comparison with Prior Work");
P("Fraser *et al.* found that a search-based test generator raised coverage but did not help testers find more faults [@fraser15]. The present study found a large improvement in fault detection. Several differences may explain this. An LLM reads the specification and writes assertions about expected behaviour, whereas EvoSuite generates inputs and records observed behaviour, leaving the oracle problem to the human. The tester here was a beginner, for whom the AI's test ideas added most. And the outcome here was detection of seeded faults by the suite itself, rather than bugs reported by participants. The results are therefore not contradictory, but they suggest that the oracle-writing ability of LLMs changes what automated assistance can contribute.");
H2("Limitations of the SEFS Solution");
UL([
  "**Master key and IV reuse.** Every meta file is encrypted with the same master key and IV, as the specification requires. In CTR mode this reuses the keystream, so the XOR of two meta files equals the XOR of their plaintexts. The fix is a fresh random IV per meta file, stored alongside it.",
  "**Unprotected master key.** `master.key` is stored in plaintext. Anyone who can read it can decrypt every meta file and hence every chunk key. Passwords authenticate users to the software but do not protect the data cryptographically; a stronger design would derive or wrap keys from user passwords or use a key manager.",
  "**One key for two purposes.** Each chunk key is used both for AES-CTR encryption and for HMAC. No practical attack is known for this combination, but separate keys derived with a key-derivation function would follow the principle of key separation.",
  "**Password hashing parameters.** PBKDF2-HMAC-SHA1 with 20,000 iterations meets the minimum in the NIST guidance cited [@sp80063b] but is low compared with current practice, which uses much higher iteration counts or memory-hard functions.",
  "**Plaintext Master File List.** File names are visible to anyone with access to the folder, although contents remain encrypted.",
  "**Whole-file re-encryption.** Every write stores the whole file again. This is simple and always uses the minimum number of chunks, but its cost grows with file size.",
  "**Interoperability not yet confirmed.** The exchange with Group 3 is in progress.",
]);
H2("Threats to Validity");
H3("Internal Validity");
P("The times are the tester's estimates, not measured; the manual arm went 40 minutes over budget while the AI arm stayed under it. The AI arm deviated from the plan in two ways: an isolated agent was used instead of the chat interface, and the review was a single group walkthrough rather than a test-by-test review by the tester alone. AI assistance was also used in setting up the experiment: fault locations were AI-suggested, fault M01 was AI-written, and the tester's instructions and examples were AI-prepared. The fault author was a member of the same team, although the faults were hidden from the tester and from the AI.");
H3("Construct Validity");
P("Seeded faults are a stand-in for real defects; their validity is supported by prior work [@andrews, @just], but they are small, single-point edits. A fault counts as detected if any test fails, which does not distinguish a test that pinpoints the fault from one that fails incidentally.");
H3("External Validity");
P("There was one tester, with no IT background, one AI run with one model, one system and twenty faults. An experienced tester would probably narrow the gap, and a different model or prompt set might perform differently. The AI suite's much larger size (340 cases against 8 tests) is part of the effect being measured, not a confound to be removed, but it means the result compares two ways of working rather than tests of equal number.");
H3("Conclusion Validity");
P("With twenty faults the confidence intervals are wide. The difference is nonetheless significant (p = 0.0039), and its confidence interval excludes zero by a wide margin.");

// ---------- VII. Conclusion
H1("Conclusion and Future Work");
P("This project-built SEFS, a Secure Encrypted File System in pure Python that authenticates users with salted PBKDF2 hashes, stores files as linked chains of AES-128-CTR encrypted chunks with per-chunk keys, verifies every chunk's HMAC before decryption, protects metadata with a digest list, and writes every change atomically. All 52 recorded demonstration checks across Parts 1–3 behaved as specified, every tampering attack tried was detected, and the tooling for the Part 4 exchange is complete and self-checked.");
P("The controlled experiment answered its research question for this setting. Given the same specification and frozen code, the AI-assisted suite detected 70% of twenty hidden seeded faults against 25% for the manual suite (p = 0.0039), with higher coverage, fewer false positives and less than a third of the tester time. Its advantage was breadth: systematic boundary, character and read-back tests that a beginner did not write. Human review remained necessary, since one generated test was wrong, and neither approach was complete, since six subtle tamper and boundary faults escaped every suite.");
P("Future work falls into three groups.");
UL([
  "**System.** Encrypt each meta file under its own random IV; protect the master key by deriving or wrapping it from user credentials; derive separate encryption and MAC keys for each chunk; raise the password-hashing cost; and complete the interoperability exchange with Group 3.",
  "**Testing.** Add hand-crafted white-box tests for the six faults that escaped every suite, and keep the 340-case AI-assisted suite as the regression suite for future changes.",
  "**Study.** Repeat the experiment with a second AI run (`ai/run2`), a second and more experienced tester, timed sessions and a larger set of faults, to test how far the result generalizes.",
]);

// ================================================================= RENDER
const figNo = {}, tabNo = {};
let nf = 0, nt = 0;
for (const b of blocks) {
  if (b.k === "fig") figNo[b.id] = ++nf;
  if (b.k === "tab") tabNo[b.id] = ++nt;
}
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

// inline markup: **bold**, *italic*, `code`, [@a, @b] citations, {fig:id} {tab:id}
function runs(text, base = {}) {
  text = text.replace(/\{(fig|tab):([a-z0-9]+)\}/g, (_, t, id) => {
    const n = t === "fig" ? figNo[id] : tabNo[id];
    if (!n) throw new Error("unknown " + t + " " + id);
    return String(n);
  });
  text = text.replace(/\[@([^\]]+)\]/g, (_, ks) => "\u27E6" + citeNums(ks.split(",").map((s) => s.trim().replace(/^@/, ""))).join(",") + "\u27E7");
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\u27E6[0-9,]+\u27E7)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), ...base }));
    const t = m[0];
    if (t.startsWith("\u27E6")) {
      t.slice(1, -1).split(",").forEach((n, i) => {
        if (i) out.push(new TextRun({ text: ", ", ...base }));
        out.push(new InternalHyperlink({ anchor: `ref${n}`, children: [new TextRun({ text: `[${n}]`, ...base })] }));
      });
    } else if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else if (t.startsWith("`")) out.push(new TextRun({ text: t.slice(1, -1), font: "Courier New", ...base, size: (base.size || BODY) - 2 }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), ...base }));
  return out;
}

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
const thin = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const cellBorders = { top: thin, bottom: thin, left: thin, right: thin };

let h1 = 0, h2 = 0, h3 = 0;
const body = [];
for (const b of blocks) {
  if (b.k === "h1" || b.k === "h1nonum") {
    let label = b.t.toUpperCase();
    if (b.k === "h1") { h1 += 1; h2 = 0; label = `${h1}   ${b.t}`; } else label = b.t;
    body.push(new Paragraph({ style: "Heading1", children: [new TextRun({ text: label })] }));
  } else if (b.k === "h2") {
    h2 += 1; h3 = 0;
    body.push(new Paragraph({ style: "Heading2", children: [new TextRun({ text: `${h1}.${h2}   ${b.t}` })] }));
  } else if (b.k === "h3") {
    h3 += 1;
    body.push(new Paragraph({ style: "Heading3", children: [new TextRun({ text: `${h1}.${h2}.${h3}   ${b.t}` })] }));
  } else if (b.k === "p") {
    body.push(new Paragraph({ children: runs(b.t), alignment: b.o.noJustify ? AlignmentType.LEFT : AlignmentType.JUSTIFIED, indent: b.o.noIndent ? undefined : { firstLine: 284 } }));
  } else if (b.k === "ul" || b.k === "ol") {
    b.items.forEach((it) => body.push(new Paragraph({ children: runs(it), alignment: AlignmentType.JUSTIFIED, numbering: { reference: b.k === "ul" ? "bullets" : `num${blocks.indexOf(b)}`, level: 0 } })));
  } else if (b.k === "fig") {
    const file = path.join(__dirname, "figures", b.file);
    const { w, h } = pngSize(file);
    const wpx = Math.round(b.w * 96), hpx = Math.round(wpx * h / w);
    body.push(new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 120, after: 60 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(file), transformation: { width: wpx, height: hpx }, altText: { title: `Figure ${figNo[b.id]}`, description: b.caption, name: b.id } })] }));
    body.push(new Paragraph({ style: "Caption", children: [new TextRun({ text: `Figure ${figNo[b.id]}. `, bold: true, size: 20 }), ...runs(b.caption, { size: 20 })] }));
  } else if (b.k === "tab") {
    const sz = b.o.small ? 19 : 20;
    body.push(new Paragraph({ alignment: AlignmentType.CENTER, keepNext: true, spacing: { before: 200, after: 80 }, children: [new TextRun({ text: `Table ${tabNo[b.id]}. `, bold: true, size: 20 }), new TextRun({ text: b.caption, size: 20 })] }));
    const total = b.widths.reduce((a, c) => a + c, 0);
    const mk = (cells, head, last) => new TableRow({
      tableHeader: head, cantSplit: true,
      children: cells.map((c, i) => new TableCell({
        borders: cellBorders, width: { size: b.widths[i], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
        shading: head ? { fill: "E7E6E6", type: ShadingType.CLEAR, color: "auto" } : undefined,
        margins: { top: 40, bottom: 40, left: 80, right: 80 },
        children: [new Paragraph({ keepNext: !last, spacing: { before: 0, after: 0, line: 240 }, alignment: AlignmentType.LEFT, children: runs(String(c), { size: sz, bold: head || undefined }) })],
      })),
    });
    body.push(new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: b.widths, alignment: AlignmentType.CENTER, rows: [mk(b.head, true, false), ...b.rows.map((r, i) => mk(r, false, i === b.rows.length - 1))] }));
    body.push(new Paragraph({ spacing: { before: 0, after: 120 }, children: [] }));
  } else if (b.k === "code") {
    b.lines.forEach((l) => body.push(new Paragraph({ spacing: { before: 0, after: 0, line: 240 }, indent: { left: 360 }, children: [new TextRun({ text: l, font: "Courier New", size: 18 })] })));
  } else if (b.k === "break") {
    body.push(new Paragraph({ children: [new PageBreak()] }));
  }
}

// ---------- references (numbered in order of first citation)
body.push(new Paragraph({ style: "Heading1", children: [new TextRun({ text: "References" })] }));
refOrder.forEach((k, i) => {
  body.push(new Paragraph({
    spacing: { before: 0, after: 60, line: 252 }, alignment: AlignmentType.LEFT, keepLines: true,
    indent: { left: 567, hanging: 567 }, tabStops: [{ type: TabStopType.LEFT, position: 567 }],
    children: [new Bookmark({ id: `ref${i + 1}`, children: [new TextRun({ text: `[${i + 1}]`, size: 20 })] }), new TextRun({ text: "\t", size: 20 }), ...runs(REFS[k], { size: 20 })],
  }));
});
const unused = Object.keys(REFS).filter((k) => !refOrder.includes(k));
if (unused.length) console.warn("unused references:", unused.join(", "));

// ---------- appendices
body.push(new Paragraph({ children: [new PageBreak()] }));
body.push(new Paragraph({ style: "Heading1", children: [new TextRun({ text: "Appendix A   Reproducing the Results" })] }));
body.push(new Paragraph({ spacing: { after: 0 }, children: [new TextRun("The repository "), new ExternalHyperlink({ link: REPO, children: [new TextRun({ text: REPO, style: "Hyperlink" })] })] }));
body.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, children: runs("holds the code, tests, logs and analysis. From the project folder, on Windows PowerShell:") }));
[
  "python -m venv .venv; .venv\\Scripts\\Activate.ps1",
  "pip install -r requirements.txt; pip install -e .",
  "python -m pytest tests\\acceptance tests\\format -v          # 18 tests",
  "python -m pytest tests\\ai\\run1 -q                          # 340 cases",
  "python tools\\run_mutants.py --tests tests\\manual",
  "python tools\\run_mutants.py --tests tests\\manual_extended",
  "python tools\\run_mutants.py --tests tests\\ai\\run1",
  "python tools\\measure_coverage.py --tests tests\\manual --html",
  "python analysis\\analyze.py --arms manual manual_extended ai/run1",
  "python tools\\interop.py outgoing --group \"Group 3\"",
].forEach((l) => body.push(new Paragraph({ spacing: { before: 0, after: 0, line: 240 }, indent: { left: 360 }, children: [new TextRun({ text: l, font: "Courier New", size: 18 })] })));
body.push(new Paragraph({ spacing: { before: 120 }, alignment: AlignmentType.JUSTIFIED, children: runs("The seeded faults (`mutants/*.toml`) are deliberately not in the public repository, so that future testers cannot see them; they are needed only to rerun the scoring. The scoring outputs (`analysis/mutants_*.csv`), the results tables (`analysis/results.md`) and every log are in the repository.") }));

body.push(new Paragraph({ style: "Heading1", children: [new TextRun({ text: "Appendix B   Full Text of the Standard AI Prompts" })] }));
[
  ["P-001", "Read CONTEXT.md and conftest.py. Propose pytest tests for Part 1 (user authentication): register_user, delete_user, is_user_valid, match_user and change_user_password, including input-validation boundaries. Write them to proposed/test_authentication_<id>.py."],
  ["P-002", "Propose pytest tests for encryption round trips: create_file, encrypt_file, decrypt_file, read_from_file, write_to_file and file_size must return exactly the data that was stored, for empty, small and binary contents. Write them to proposed/test_round_trip_<id>.py."],
  ["P-003", "Propose pytest tests for chunk boundaries: file sizes and read/write positions around 0, 1023, 1024, 1025, 2047, 2048 and 2049 bytes, the chunk-count rule, appends to partial chunks and inserts that spill into a new chunk. Write them to proposed/test_chunk_boundaries_<id>.py."],
  ["P-004", "Propose pytest tests for tamper handling: modified, missing, swapped and extra chunk files, edited meta files, edited Master File List, and wrong owners or passwords, for file_integrity_check, system_health_check and the read/write functions. Write them to proposed/test_tamper_<id>.py."],
  ["P-005", "Review the tests proposed so far against CONTEXT.md. List any rule in the specification that no test checks yet, then propose tests for those. Write them to proposed/test_gaps_<id>.py."],
].forEach(([id, t]) => body.push(new Paragraph({ alignment: AlignmentType.LEFT, indent: { left: 360 }, children: [new TextRun({ text: id + ". ", bold: true }), new TextRun({ text: t, italics: true })] })));

// ---------- title block, abstract and keywords
const front = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 600, after: 240, line: 300 }, children: [new TextRun({ text: "AI-Assisted versus Manual Test Generation for a Secure Encrypted File System: Design, Implementation and Controlled Evaluation", bold: true, size: 40 })] }),
  new Paragraph({ spacing: { after: 0 }, children: [] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "Pascal Felix Erotu", size: 24 }), new TextRun({ text: "  ·  MAY26/MAIDS/0056U", size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "Daniel Odong", size: 24 }), new TextRun({ text: "  ·  MAY26/MAIDS/0883U", size: 22 })] }),
  new Paragraph({ spacing: { after: 0 }, children: [] }),
  new Paragraph({ spacing: { after: 0 }, children: [] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "Group 6, Cryptosystems", italics: true, size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 0 }, children: [new TextRun({ text: "Uganda Technology and Management University (UTAMU), Kampala, Uganda", italics: true, size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 360 }, children: [new TextRun({ text: "December 2026", size: 20 })] }),
  new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 160 }, children: [
    new TextRun({ text: "Abstract", bold: true, italics: true, size: 22 }), new TextRun({ text: "—", bold: true, size: 22 }),
    new TextRun({ text: "Encrypted file systems must keep data confidential and detect tampering, and their test suites must be strong enough to catch the subtle implementation errors that undermine those guarantees. This report presents SEFS, a Secure Encrypted File System implemented in pure Python, and a controlled experiment that asks whether AI-assisted test generation finds more implementation defects than manually designed tests under a fixed time budget. SEFS stores passwords as salted PBKDF2 hashes, splits files into linked 1,076-byte chunks encrypted with AES-128-CTR under per-chunk keys, authenticates every chunk with HMAC-SHA256 before decrypting it, and protects metadata with a list of SHA-256 digests; all 52 recorded demonstration checks across the three implementation parts behaved as specified. For the experiment, the code was frozen and 20 realistic faults were seeded across authentication, encryption round trips, chunk boundaries and tamper handling, hidden from every test author. A beginner tester wrote a manual suite within the budget, and an isolated AI assistant proposed tests from five standard prompts, which the tester reviewed. The AI-assisted suite detected 14 of the 20 faults (70%) against 5 of 20 (25%) for the manual suite, a difference of 45 percentage points (95% bootstrap confidence interval 25 to 65; McNemar exact p = 0.0039), with higher line coverage (87.7% against 70.9%), fewer false-positive failures (1 against 5) and less tester time (50 against 160 minutes). Six faults escaped every suite. The results support AI assistance for building broad regression suites, provided every generated test is reviewed, and identify targeted tamper tests as the remaining gap.", size: 22 }),
  ] }),
  new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 240 }, children: [
    new TextRun({ text: "Index Terms", bold: true, italics: true, size: 22 }), new TextRun({ text: "—", bold: true, size: 22 }),
    new TextRun({ text: "Encrypted file systems, authenticated encryption, AES-CTR, software testing, large language models, mutation testing.", size: 22 }),
  ] }),
];
const tocPages = [
  // Table of contents (author's addition). Word fills in the page numbers: see update_toc.ps1.
  new Paragraph({ alignment: AlignmentType.LEFT, spacing: { after: 200 }, children: [new TextRun({ text: "Table of Contents", bold: true, size: 32 })] }),
  new TableOfContents("Table of Contents", { hyperlink: true, headingStyleRange: "1-3" }),
];

// ---------------------------------------------------------------- document
const numberingConfig = [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 568, hanging: 284 } } } }] }];
blocks.forEach((b, i) => {
  if (b.k === "ol") numberingConfig.push({ reference: `num${i}`, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1)", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 568, hanging: 284 } } } }] });
});

const PAGE = { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440, header: 708, footer: 708 } };
const HEADER = () => new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "Group 6 · SEFS: AI-Assisted versus Manual Test Generation", italics: true, size: 18, color: "555555" })] })] });
const FOOTER = () => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ children: [PageNumber.CURRENT], size: 20 })] })] });

const doc = new Document({
  creator: "Group 6", title: "AI-Assisted versus Manual Test Generation for a Secure Encrypted File System",
  description: "Group 6 SEFS project report",
  styles: {
    default: { document: { run: { font: FONT, size: BODY }, paragraph: { spacing: { after: 120, line: 276 } } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 28, bold: true }, paragraph: { alignment: AlignmentType.LEFT, spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading1Sub", name: "Heading 1 Sub", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 24, bold: true }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 200 }, keepNext: true } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true }, paragraph: { spacing: { before: 200, after: 100 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, bold: true, italics: true }, paragraph: { spacing: { before: 120, after: 60 }, keepNext: true, outlineLevel: 2 } },
      { id: "Caption", name: "Caption", basedOn: "Normal", next: "Normal", run: { font: FONT, size: 20 }, paragraph: { alignment: AlignmentType.CENTER, spacing: { before: 0, after: 200, line: 240 } } },
    ],
  },
  numbering: { config: numberingConfig },
  // Three sections: the cover page has no page number; the pages before the Introduction are
  // numbered i, ii, iii ...; the Introduction starts again at 1.
  sections: [
    { properties: { page: PAGE }, footers: { default: new Footer({ children: [new Paragraph({ children: [] })] }) }, headers: { default: new Header({ children: [new Paragraph({ children: [] })] }) }, children: front },
    { properties: { type: SectionType.NEXT_PAGE, page: { ...PAGE, pageNumbers: { start: 1, formatType: NumberFormat.LOWER_ROMAN } } }, headers: { default: HEADER() }, footers: { default: FOOTER() }, children: tocPages },
    { properties: { type: SectionType.NEXT_PAGE, page: { ...PAGE, pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL } } }, headers: { default: HEADER() }, footers: { default: FOOTER() }, children: body },
  ],
});

Packer.toBuffer(doc).then((buf) => {
  fs.writeFileSync(path.join(__dirname, OUT), buf);
  console.log(`Wrote ${OUT}: ${nf} figures, ${nt} tables, ${refOrder.length} references`);
});
