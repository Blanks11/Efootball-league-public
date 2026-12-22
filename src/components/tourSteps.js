const s = (target, title, text) => ({ target, title, text });

export const TOURS = {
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
    s('players-input', 'Enter your players', 'Type or paste your list of players here.'),
    s('players-parse', 'Read the list', 'Tap this to turn your text into players. Check them, then confirm with the add button that appears.'),
  ] },
  groups: { title: 'Drawing teams or groups', steps: [
    s('groups-area', 'Draw and arrange', 'Run the draw here and move players if needed. Save before making fixtures.'),
  ] },
  fixtures: { title: 'Creating fixtures', steps: [
    s('fixtures-area', 'Set up matches', 'Choose how many times players meet, if asked, then generate the matches.'),
  ] },
  results: { title: 'Entering results', steps: [
    s('results-shot', 'Use a screenshot', 'Upload a full-time screenshot to have the score read for you, or enter it by hand.'),
    s('results-pick', 'Pick the match', 'Choose the fixture, check the score and statistics, then save.'),
  ] },
  knockout: { title: 'Knockout bracket', steps: [
    s('knockout-area', 'Build the bracket', 'Create the bracket once your entrants or qualifiers are ready. Tap a match to enter its result.'),
  ] },
  ratings: { title: 'Player ratings', steps: [
    s('ratings-area', 'Upload ratings', 'Add the home and away rating screenshots, check the names and numbers, then save.'),
  ] },
};
