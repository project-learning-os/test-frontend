export const binarySearch = {
  id: 'cs.binary_search',
  title: 'Binary search',
  elements: [
    { id: 'intro', type: 'brief', payload: { body: 'Find a value in a **sorted** list by halving the search range.' } },
    {
      id: 'cost',
      type: 'derivation',
      payload: { steps: ['After one comparison, $n/2$ items remain.', 'After $k$ comparisons, $n/2^k$ remain.', 'It stops when $n/2^k = 1$, so $k = \\log_2 n$.'] },
    },
    {
      id: 'compare',
      type: 'comparison',
      payload: { body: '| Search | Needs sorted input | Worst case |\n|---|---|---|\n| Linear | No | $O(n)$ |\n| Binary | Yes | $O(\\log n)$ |' },
    },
    {
      id: 'check',
      type: 'mcq',
      payload: {
        mode: 'practice',
        prompt: 'What is the most comparisons needed for 16 sorted items?',
        options: [{ id: 'four', text: '4' }, { id: 'five', text: '5' }, { id: 'eight', text: '8' }],
        answerId: 'five',
        explanation: 'The worst case is $\\lfloor \\log_2 16 \\rfloor + 1 = 5$.',
      },
    },
    {
      id: 'self',
      type: 'reflect',
      payload: { mode: 'ungraded', prompt: 'Could you write this from memory?', options: [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'Not yet' }] },
    },
  ],
};
