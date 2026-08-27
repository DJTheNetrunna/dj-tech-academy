DJ TECH ACADEMY — VERSION 1

PLATFORM
- Static HTML, CSS, and vanilla JavaScript
- No build step, database, account, analytics, or backend required
- Published with GitHub Pages at https://djthenetrunna.github.io/dj-tech-academy/
- Course progress is stored only in the visitor's local browser storage

CONTENT
- Searchable Linux command guide with 131 commands
- 8 course pages and 3 guided learning paths
- Complete Linux Essentials and Bash Scripting curricula
- Practical labs, quizzes, and local course-completion controls
- 6 portfolio project guides
- Earn With Tech service pathways
- 6 downloadable operational templates
- Sitemap, robots.txt, and RSS metadata

LOCAL PREVIEW
1. cd dj-tech-academy
2. python3 -m http.server 8000
3. Open http://localhost:8000

VERIFICATION
1. npm install
2. npm run test

The canonical test command checks shared JavaScript syntax, regression tests, course structure, deployment metadata, and HTML validity.

PUBLISHING CHECKLIST
1. Run npm run test.
2. Run an internal-link scan and browser smoke test.
3. Review public contact information and pricing examples.
4. Review security lessons against current platform versions.
5. Merge to main so GitHub Pages can publish the update.

PRIVACY APPROACH
The site does not use accounts or analytics. Course completion is saved with localStorage on the visitor's device and can be reset from the Courses page.
