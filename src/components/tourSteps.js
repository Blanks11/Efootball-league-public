const s = (target, title, text) => ({ target, title, text });

export const TOURS = {
  setup: { title: 'Set up your tournament', steps: [
    s('setup-name', 'Name it', 'This is what your players and viewers will see.'),
    s('setup-style', 'Pick a style', 'League: one table. League + Knockout: the table, then the best go to a bracket. Knockout: lose and you are out. Team groups or group draw: groups first, then a bracket.'),
    s('setup-replays', 'How often they meet', 'Once: each pair plays one match. Twice: like home and away. Or three times.'),
    s('setup-create', 'Create it', 'Tap here when you are happy. You add players next.'),
  ] },
  page: { title: 'Welcome to your tournament', steps: [
    s('tile-entrants', 'Start with Players', 'Tap Players to add everyone who is competing. This comes first.'),
    s('tile-groups', 'Teams or groups', 'After adding players, draw them into teams or groups here.'),
    s('tile-fixtures', 'Fixtures', 'Then generate the matches your players will play.'),
    s('tile-results', 'Results', 'After each match, enter the score here. Tables update from your results.'),
    s('tile-knockout', 'Knockout', 'Build the bracket and follow the winners to the final.'),
    s('tile-ratings', 'Ratings', 'Optionally upload player ratings after a match.'),
    s('passcode', 'Set a viewer passcode', 'New tournaments are private. Visitors need the passcode you save here.'),
    s('invite', 'Invite your viewers', 'Copy this link and share it, along with the passcode.'),
    s('tab-announcements', 'Announcements', 'Post a message that your viewers will see.'),
  ] },
  entrants: { title: 'Adding players', steps: [
    s('players-input', 'Paste your sign-ups', 'Put one player per line, with their club if they chose one. Messy chat messages are fine for the AI.'),
    s('players-parse', 'AI Parser', 'Reads messy text and picks out names and clubs. It has a daily limit and dims when used up.'),
    s('players-normal', 'Normal Parser', 'No AI and no limit. Best for a tidy list. Whichever you use, check the names, then tap the add button that appears.'),
  ] },
  groups: { title: 'Drawing teams or groups', steps: [
    s('groups-area', 'Draw and arrange', 'Run the draw here and move players if needed. Save before making fixtures.'),
  ] },
  fixtures: { title: 'Creating fixtures', steps: [
    s('fixtures-area', 'Set up matches', 'Choose how many times players meet, if asked, then generate the matches.'),
  ] },
  results: { title: 'Entering results', steps: [
    s('results-shot', '1. Upload the screenshot', 'Choose the full-time match stats screen. Wait while the AI reads the score and stats.'),
    s('results-pick', '2. Check the match', 'Make sure the right fixture is chosen. Correct the score or stats if needed. No screenshot? Type them in.'),
    s('results-save', '3. Save the result', 'Tap Save result. The tables update from it.'),
  ] },
  knockout: { title: 'Knockout bracket', steps: [
    s('knockout-area', 'Build the bracket', 'Create the bracket once your entrants or qualifiers are ready. Tap a match to enter its result.'),
  ] },
  ratings: { title: 'Player ratings', steps: [
    s('ratings-fixture', '1. Link the match', 'Optional, but choose the fixture these ratings belong to.'),
    s('ratings-team-home', '2. Pick the home team', 'Choose whose ratings you are uploading.'),
    s('ratings-photos-home', '3. Add screenshots', 'Choose the player ratings screens for this team, including substitutes.'),
    s('ratings-read-home', '4. Read the ratings', 'Tap Read and wait. Check every name and number, then tap the Save button that appears. Repeat for the away team.'),
  ] },
};
