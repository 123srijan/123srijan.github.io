(() => {
  const cast = [
    { name: 'Chai Captain', emoji: '☕' },
    { name: 'Spreadsheet Shanti', emoji: '📊' },
    { name: 'Auto-Pilot Bittu', emoji: '🛺' },
    { name: 'DJ Dadi', emoji: '🪩' },
    { name: 'Wi-Fi Baba', emoji: '📶' },
    { name: 'Noodle Ninja', emoji: '🍜' }
  ];
  const rounds = [
    { who: 0, scene: 'The kettle has been silent for four minutes.', line: '“No meeting has ever improved after the chai got cold.”' },
    { who: 1, scene: 'The wedding budget is running on vibes.', line: '“I made a spreadsheet for the spreadsheet that tracks our spreadsheet.”' },
    { who: 2, scene: 'A shortcut appears. It is definitely not a shortcut.', line: '“The map says two minutes. The cow says this road is closed.”' },
    { who: 3, scene: 'Someone has touched the aux cable.', line: '“I have saved this party with one remix and a very serious shoulder move.”' },
    { who: 4, scene: 'The video call freezes at the worst possible moment.', line: '“I can fix the Wi-Fi. I cannot fix what you just said while muted.”' },
    { who: 5, scene: 'The snack cupboard is mysteriously empty.', line: '“I was meal-prepping. The evidence is currently in my noodle bowl.”' },
    { who: 1, scene: 'A friend says the plan is flexible.', line: '“Wonderful. I have made a 19-step flexible plan.”' },
    { who: 2, scene: 'The passenger asks if the ride is almost over.', line: '“We have reached the scenic part where my auto negotiates with traffic.”' },
    { who: 3, scene: 'The family group chat has sent 87 messages.', line: '“I read the last two. Someone needs a dance break and a snack.”' },
    { who: 0, scene: 'A friend asks for just one tiny favor.', line: '“First, sit down. Second, tell me who forgot to bring biscuits.”' },
    { who: 4, scene: 'The router light is blinking like a tiny disco.', line: '“The internet is not gone. It is simply thinking about its choices.”' },
    { who: 5, scene: 'A recipe says the dish serves two.', line: '“Two? Correct. One for me now, one for me during the credits.”' },
    { who: 2, scene: 'A tourist asks for the fastest route across town.', line: '“Fastest route is confidence. I have plenty; the traffic has questions.”' },
    { who: 0, scene: 'The tea leaves are almost gone.', line: '“Emergency meeting! The biscuit supply is also looking suspicious.”' },
    { who: 1, scene: 'Everyone is choosing a movie.', line: '“I have ranked the options by runtime, snack breaks, and plot confusion.”' },
    { who: 3, scene: 'The playlist has reached a very quiet song.', line: '“Nobody panic. I know a dance move for every possible mood.”' },
    { who: 5, scene: 'A friend says they are not hungry.', line: '“Excellent. I will order extra so your future self can apologize.”' },
    { who: 4, scene: 'The password hint says “something easy.”', line: '“Try the password. If that fails, blame the router with respect.”' },
    { who: 3, scene: 'The power goes out mid-party.', line: '“Perfect lighting. Now everyone clap on the beat I am imagining.”' },
    { who: 1, scene: 'The group cannot pick a meeting time.', line: '“I have made a poll. The poll has a reminder and a backup poll.”' }
  ];
  const el = id => document.getElementById(id);
  let deck = [], index = 0, score = 0, streak = 0, locked = false, timerId, timeLeft = 12;
  function shuffle(items) { const copy = [...items]; for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; }
  function start() {
    clearInterval(timerId); deck = shuffle(rounds).slice(0, 10); index = score = streak = 0; locked = false; el('endNote').replaceChildren(); el('endNote').hidden = true; el('game').hidden = false; showRound();
  }
  function showRound() {
    const item = deck[index]; locked = false;
    el('round').textContent = `${index + 1} / ${deck.length}`; el('score').textContent = score; el('streak').textContent = `${streak}×`;
    el('speakerEmoji').textContent = '🎭'; el('scene').textContent = item.scene; el('line').textContent = item.line;
    clearInterval(timerId); timeLeft = 12; el('timeLeft').textContent = timeLeft; el('timerBar').style.transform = 'scaleX(1)';
    timerId = setInterval(() => { timeLeft--; el('timeLeft').textContent = timeLeft; el('timerBar').style.transform = `scaleX(${timeLeft / 12})`; if (timeLeft <= 0) answer(null, -1, item.who, true); }, 1000);
    el('feedback').textContent = 'Pick the character who would say this.'; el('feedback').className = 'feedback'; el('next').hidden = true;
    const distractors = shuffle(cast.map((_, i) => i).filter(i => i !== item.who)).slice(0, 3);
    const options = shuffle([item.who, ...distractors]); const choices = el('choices'); choices.replaceChildren();
    options.forEach((characterIndex, optionIndex) => {
      const character = cast[characterIndex], button = document.createElement('button'); button.type = 'button'; button.className = 'choice'; button.textContent = `${character.emoji}  ${character.name}`; button.addEventListener('click', () => answer(button, characterIndex, item.who)); choices.append(button);
    });
  }
  function answer(button, picked, correct, timedOut = false) {
    if (locked) return; locked = true; clearInterval(timerId); const buttons = [...el('choices').children]; buttons.forEach(item => { item.disabled = true; if (cast.find(character => item.textContent.includes(character.name))?.name === cast[correct].name) item.classList.add('correct'); });
    const right = picked === correct; if (right) { streak++; score += 100 + Math.min(streak - 1, 5) * 20 + timeLeft * 5; el('feedback').textContent = streak > 1 ? `Nailed it! ${streak} in a row — comedy genius.` : 'Nailed it! That character is so predictable.'; el('feedback').className = 'feedback good'; }
    else { streak = 0; button?.classList.add('wrong'); el('feedback').textContent = timedOut ? `Time's up! The line belonged to ${cast[correct].name}.` : `Not quite! That was ${cast[correct].name}.`; el('feedback').className = 'feedback bad'; }
    el('speakerEmoji').textContent = cast[correct].emoji; el('speakerEmoji').parentElement.classList.add('pop'); setTimeout(() => el('speakerEmoji').parentElement.classList.remove('pop'), 260);
    el('score').textContent = score; el('streak').textContent = `${streak}×`; el('next').textContent = index + 1 === deck.length ? 'See my result →' : 'Next round →'; el('next').hidden = false;
  }
  el('next').addEventListener('click', () => { index++; if (index >= deck.length) { el('game').hidden = true; el('endNote').hidden = false; const result = document.createElement('span'); result.textContent = score >= 900 ? `Legendary timing! ${score} points. The writers’ room is calling.` : score >= 600 ? `Solid comic instincts! ${score} points. One more round?` : `You scored ${score} points. The cast has prepared a dramatic rematch.`; const restart = document.createElement('button'); restart.type = 'button'; restart.className = 'next-button'; restart.textContent = 'Play another set ↻'; restart.addEventListener('click', start); el('endNote').append(result, document.createElement('br'), restart); } else showRound(); });
  start();
})();
