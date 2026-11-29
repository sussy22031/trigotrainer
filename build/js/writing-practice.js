const writingTypes = {
  english: [
    { key: 'scenery', label: 'Scene description' },
    { key: 'dialogue', label: 'Dialogue' },
    { key: 'vocabulary', label: 'Vocabulary' },
    { key: 'sensory', label: 'Sensory detail' },
    { key: 'figurative', label: 'Figurative language' },
    { key: 'revision', label: 'Revision' },
  ],
  chinese: [
    { key: 'scenery', label: '寫景' },
    { key: 'dialogue', label: '對話' },
    { key: 'vocabulary', label: '詞彙' },
    { key: 'sensory', label: '感官細節' },
    { key: 'figurative', label: '比喻' },
    { key: 'revision', label: '改寫' },
  ],
};

const writingPrompts = {
  english: [
    { type: 'scenery', excerpt: 'Between the ridges, dusk gathered like blue smoke. One kitchen window held a square of gold against the field.', prompt: 'Rewrite the scene from the point of view of someone returning after many years. Keep the light detail, but change what it means.', note: 'The image moves from a broad landscape to one small human signal. That change of scale makes the window feel inhabited without explaining who is inside.', source: 'Original practice passage', rubric: ['The place is clear from concrete details.', 'The returning point of view changes the mood.', 'At least one sentence uses a deliberate rhythm.'] },
    { type: 'scenery', excerpt: 'I know a bank where the wild thyme blows, / Where oxlips and the nodding violet grows.', prompt: 'Notice how plant names make the place specific. Describe a real or imagined place using two precise living details and one movement.', note: 'The line names particular plants rather than saying only “flowers.” “Nodding” gives the flowers a small motion and makes the bank feel alive.', source: 'Public domain: William Shakespeare, A Midsummer Night’s Dream, 2.1', rubric: ['Two specific living details appear.', 'A verb gives the scene movement.', 'The description avoids a list-like cadence.'] },
    { type: 'dialogue', excerpt: '“You said the road was shorter,” Mara said. “It is,” Eli replied. “Just not when you keep looking back.”', prompt: 'Write two new lines of dialogue about a delayed train. Let one speaker hide their real concern beneath an ordinary complaint.', note: 'The reply redirects the literal meaning of “shorter.” Subtext comes from the gap between the stated subject and the emotional subject.', source: 'Original practice passage', rubric: ['The speakers sound distinct.', 'One line carries an unstated concern.', 'The exchange stays concise.'] },
    { type: 'vocabulary', excerpt: 'At the edge of the harbor, the last boats dissolved into the gloaming.', word: 'gloaming', definition: 'Twilight; the dim time just after sunset.', prompt: 'Use “gloaming” in a new sentence that lets the reader infer its meaning from context.', note: '“Gloaming” is a literary word for twilight. Context can teach a word through nearby clues such as fading light, lamps, or the first stars.', source: 'Original practice passage', rubric: ['The word is used naturally.', 'Context hints at the time of day.', 'The sentence adds a specific image.'] },
    { type: 'vocabulary', excerpt: 'The glass greenhouse looked luminous against the unlit garden.', word: 'luminous', definition: 'Giving off light or seeming to glow.', prompt: 'Write a sentence using “luminous” for something that does not literally produce light.', note: '“Luminous” can describe reflected light or a vivid quality. The surrounding image should make the figurative use understandable.', source: 'Original practice passage', rubric: ['The word is used figuratively.', 'The comparison is easy to picture.', 'The sentence does not explain the image twice.'] },
    { type: 'sensory', excerpt: 'The stair rail was cold beneath my palm; somewhere below, a kettle began its thin, rising whistle.', prompt: 'Add one smell and one visual detail without using the words “I saw” or “I smelled.”', note: 'The passage combines touch and sound. Direct sensory nouns and verbs often make a scene more immediate than naming the act of sensing.', source: 'Original practice passage', rubric: ['Two requested senses are present.', 'Details are tied to the same place.', 'The added sentence avoids filter phrases.'] },
    { type: 'figurative', excerpt: 'Fog folded itself over the river, hiding the far bank one patient strip at a time.', prompt: 'Replace the personification with a comparison involving fabric, paper, or glass. Keep the slow movement.', note: 'The repeated f-sounds in “fog,” “folded,” and “far” soften the sentence. A new comparison can preserve its pace while changing its texture.', source: 'Original practice passage', rubric: ['The comparison uses a concrete object.', 'The slow movement remains.', 'The image does not mix incompatible materials.'] },
    { type: 'revision', excerpt: 'The station was old and scary. It was dark and there was a noise.', prompt: 'Rewrite this in two sentences. Replace vague adjectives with observable details and make the noise identifiable.', note: '“Old,” “scary,” “dark,” and “noise” label impressions. Specific evidence lets the reader make those judgments independently.', source: 'Original practice passage', rubric: ['At least two vague words are replaced.', 'The sound has a source or quality.', 'The revision creates a clear image.'] },
  ],
  chinese: [
    { type: 'scenery', excerpt: '曲徑通幽處，禪房花木深。', prompt: '留意「曲徑」到「禪房」的視線移動。續寫兩句景物描寫，先寫近處，再帶出遠處。', note: '「曲」與「深」不只交代形狀和位置，也讓讀者感到景物層層深入。此句出自唐代常建〈題破山寺後禪院〉。', source: '公有領域引文：唐・常建〈題破山寺後禪院〉', rubric: ['近景與遠景有先後。', '景物細節具體，不只堆疊形容詞。', '句子之間有空間上的連接。'] },
    { type: 'scenery', excerpt: '雨停後，巷口的青石泛著微光。屋簷滴下最後幾滴水，遠處的燈籠在霧裡暈成一團暖色。', prompt: '改從巷中一隻貓的視角寫這個場景。保留一個原有細節，再加入一個新的聲音。', note: '青石、滴水、燈籠分別提供觸感、聲音和色彩線索。視角改變時，選擇的細節也應跟著改變。', source: '原創練習短文', rubric: ['視角確實來自貓。', '保留一個原有景物細節。', '新聲音與巷中場景相合。'] },
    { type: 'dialogue', excerpt: '「你說那盞燈還亮著。」她望著窗紙。\n「我說的是昨天。」他把傘收好，沒有抬頭。', prompt: '接寫兩句對話，讓兩人談論一件小事，卻讓讀者察覺他們在迴避真正的問題。', note: '人物沒有直接回答彼此，動作描寫也和台詞互相補充。對話的言外之意，常來自答非所問與停頓。', source: '原創練習短文', rubric: ['兩人的語氣有所區別。', '台詞表面談小事。', '讀者能推想被迴避的情緒。'] },
    { type: 'vocabulary', excerpt: '山色氤氳，遠峰在薄霧中時隱時現。', word: '氤氳', definition: '煙氣、雲氣瀰漫的樣子；常用來寫霧氣濃而柔和。', prompt: '用「氤氳」寫一個不同於山景的場面，讓上下文自然帶出詞義。', note: '「氤氳」多描寫煙霧或香氣瀰漫。上下文可以用可見的輪廓、流動方向或氣味作為理解線索。', source: '原創練習短文', rubric: ['「氤氳」搭配恰當。', '上下文能提示詞義。', '新場景與山霧不同。'] },
    { type: 'vocabulary', excerpt: '秋風過後，空庭更顯蕭瑟。', word: '蕭瑟', definition: '寂寥冷清，常用來描寫秋景或衰敗的氣氛。', prompt: '用「蕭瑟」描寫一個非秋天的場景，並用細節支持這種氣氛。', note: '「蕭瑟」帶有冷清、寂寥的感受，不只是溫度低。可透過空曠、聲音稀少或物件狀態呈現。', source: '原創練習短文', rubric: ['使用情境自然。', '細節表現冷清感。', '不是只用近義形容詞解釋。'] },
    { type: 'sensory', excerpt: '井水帶著石壁的涼意。木桶碰上井沿，發出一聲沉沉的悶響。', prompt: '再添一個氣味和一個視覺細節，讓讀者知道故事發生在清晨。', note: '觸覺和聲音已經建立井邊的空間。新增感官線索時，讓它們同時負責提示時間，而非各自孤立。', source: '原創練習短文', rubric: ['加入氣味與視覺兩種線索。', '清晨感能從細節推知。', '新增內容仍在同一場景。'] },
    { type: 'figurative', excerpt: '暮色像一方慢慢浸開的墨，沿著牆根無聲地漫上來。', prompt: '把「墨」換成另一種材料作比喻，保留暮色逐漸擴大的感覺。', note: '比喻同時連結顏色、擴散方式和文化聯想。替換喻體時，先想它能保留原句的哪些感官特徵。', source: '原創練習短文', rubric: ['新喻體具體可感。', '保留逐漸擴大的動態。', '比喻前後特徵相合。'] },
    { type: 'revision', excerpt: '山上很美，霧很大，讓人覺得很安靜。', prompt: '改寫成兩句，不使用「美」、「大」、「安靜」，改以可觀察的景物和聲音呈現感受。', note: '抽象評語告訴讀者該有什麼感受；可觀察的形狀、距離和聲音，則讓讀者自己形成感受。', source: '原創練習短文', rubric: ['避開指定的三個詞。', '至少兩個細節可被觀察。', '景物與聲音共同營造氣氛。'] },
  ],
};

let currentLanguage = 'english';
let currentQuestion;
let draftCount = 0;

const writingQuestion = document.querySelector('#writing-question');
const writingEntry = document.querySelector('#writing-answer');
const writingForm = document.querySelector('#writing-answer-form');
const writingFeedback = document.querySelector('#writing-feedback');
const typeList = document.querySelector('#writing-type-list');
const languageLabels = {
  english: {
    typeLegend: 'Exercise types', draftReview: 'Review your draft', craftNote: 'Craft note and vocabulary',
    saveDraft: 'Save draft for review', nextExercise: 'Next exercise', guideEyebrow: 'Ways to practise',
    guideTitle: 'Try a different move.', keyboardHint: 'from the passage or draft to move to the next enabled exercise.',
    footerSubject: 'writing craft / Chinese and English', footerHelp: 'observe / draft / review',
    guideItems: [
      ['Close reading', 'Find the detail that anchors the scene.'],
      ['Imitation by structure', 'Borrow pacing or focus, never the exact wording.'],
      ['Vocabulary recall', 'Infer a word, then use it in a fresh sentence.'],
      ['Subtext dialogue', 'Let a reply reveal what a character avoids saying.'],
      ['Self-edit', 'Check sensory detail, precision, and rhythm.'],
    ],
  },
  chinese: {
    typeLegend: '練習類型', draftReview: '檢查你的草稿', craftNote: '寫作提示與詞彙',
    saveDraft: '記下草稿並檢查', nextExercise: '下一題', guideEyebrow: '練習方法',
    guideTitle: '換一種方式練習。', keyboardHint: '在引文或草稿區切換到下一個已啟用的練習。',
    footerSubject: '寫作練習 / 中英文', footerHelp: '觀察 / 起草 / 回看',
    guideItems: [
      ['細讀', '找出讓場景具體成立的細節。'],
      ['借鑑結構', '參考節奏或視角，不照搬原句。'],
      ['詞彙推想', '先從上下文推測，再用新句子練習。'],
      ['言外之意', '讓人物的回答透露他刻意避開的事。'],
      ['自行修訂', '檢查感官細節、用詞精確度與節奏。'],
    ],
  },
};

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function enabledTypes() {
  return [...typeList.querySelectorAll('input:checked')].map((input) => input.value);
}

function makeTypeFilters() {
  typeList.replaceChildren();
  writingTypes[currentLanguage].forEach((type) => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = type.key;
    checkbox.checked = true;
    checkbox.addEventListener('click', (event) => {
      checkbox.dataset.shiftClick = String(event.shiftKey);
    });
    checkbox.addEventListener('change', () => {
      if (checkbox.dataset.shiftClick === 'true') {
        typeList.querySelectorAll('input').forEach((option) => {
          option.checked = option === checkbox;
          delete option.dataset.shiftClick;
        });
      } else if (!enabledTypes().length) {
        checkbox.checked = true;
        writingFeedback.textContent = currentLanguage === 'chinese' ? '至少保留一種練習類型。' : 'Keep at least one exercise type enabled.';
        return;
      }
      showQuestion();
    });
    label.append(checkbox, document.createTextNode(type.label));
    typeList.append(label);
  });
}

function showQuestion(typeKey = null) {
  const availableTypes = enabledTypes();
  if (!availableTypes.length) return;
  const selectedType = typeKey && availableTypes.includes(typeKey) ? typeKey : randomItem(availableTypes);
  const pool = writingPrompts[currentLanguage].filter((question) => question.type === selectedType);
  currentQuestion = randomItem(pool);
  writingQuestion.lang = currentLanguage === 'chinese' ? 'zh-Hant' : 'en';
  document.querySelector('#question-type').textContent = writingTypes[currentLanguage].find((type) => type.key === selectedType).label;
  document.querySelector('#question-count').textContent = `draft ${String(draftCount + 1).padStart(2, '0')}`;
  document.querySelector('#writing-excerpt').textContent = currentQuestion.excerpt;
  document.querySelector('#writing-excerpt').lang = writingQuestion.lang;
  document.querySelector('#excerpt-credit').textContent = currentQuestion.source;
  document.querySelector('#writing-prompt').textContent = currentQuestion.prompt;
  document.querySelector('#vocabulary-focus').hidden = !currentQuestion.word;
  document.querySelector('#vocabulary-word').textContent = currentQuestion.word ?? '';
  document.querySelector('#vocabulary-definition').textContent = currentQuestion.definition ?? '';
  document.querySelector('#craft-note-text').textContent = currentQuestion.note;
  document.querySelector('#draft-label').textContent = currentLanguage === 'chinese' ? '寫下你的回應' : 'Write a short response';
  writingEntry.placeholder = currentLanguage === 'chinese' ? '寫幾句話……' : 'Write a few sentences...';
  const reviewList = document.querySelector('#draft-review-list');
  reviewList.replaceChildren();
  currentQuestion.rubric.forEach((criterion) => {
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    label.append(checkbox, document.createTextNode(criterion));
    reviewList.append(label);
  });
  writingEntry.value = '';
  writingFeedback.textContent = '';
  document.querySelector('.craft-note').open = false;
}

function localizeWritingControls() {
  const labels = languageLabels[currentLanguage];
  document.querySelector('#type-filter-title').textContent = labels.typeLegend;
  document.querySelector('.draft-review legend').textContent = labels.draftReview;
  document.querySelector('.craft-note summary').textContent = labels.craftNote;
  document.querySelector('.write-submit').textContent = labels.saveDraft;
  document.querySelector('.next-writing').textContent = labels.nextExercise;
  document.querySelector('.interaction-guide .eyebrow').textContent = labels.guideEyebrow;
  document.querySelector('#interaction-guide-title').textContent = labels.guideTitle;
  document.querySelector('.keyboard-hint').innerHTML = `<kbd>Tab</kbd> ${labels.keyboardHint}`;
  document.querySelector('#writing-footer-subject').textContent = labels.footerSubject;
  document.querySelector('#writing-footer-help').textContent = labels.footerHelp;
  document.querySelectorAll('.interaction-guide li').forEach((item, index) => {
    item.querySelector('strong').textContent = labels.guideItems[index][0];
    item.querySelector('span').textContent = labels.guideItems[index][1];
  });
}

document.querySelectorAll('.writing-mode-switch button').forEach((button) => {
  button.addEventListener('click', () => {
    currentLanguage = button.dataset.language;
    document.documentElement.lang = currentLanguage === 'chinese' ? 'zh-Hant' : 'en';
    document.querySelectorAll('.writing-mode-switch button').forEach((option) => {
      option.setAttribute('aria-pressed', String(option === button));
    });
    localizeWritingControls();
    makeTypeFilters();
    showQuestion();
  });
});

writingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (writingEntry.value.trim().length < 20) {
    writingFeedback.textContent = currentLanguage === 'chinese' ? '再寫幾個字，讓想法完整一些。' : 'Add a little more so your idea has room to develop.';
    return;
  }
  draftCount += 1;
  document.querySelector('#draft-count').textContent = `drafts ${String(draftCount).padStart(2, '0')}`;
  writingFeedback.textContent = currentLanguage === 'chinese' ? '草稿已記錄在本頁；依照上方檢核表自行回看。' : 'Draft noted for this session. Review it against the checklist above.';
});

document.querySelector('#next-writing-question').addEventListener('click', () => showQuestion());

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target !== writingQuestion && event.target !== writingEntry) return;
  event.preventDefault();
  const availableTypes = enabledTypes();
  const currentIndex = availableTypes.indexOf(currentQuestion.type);
  const direction = event.shiftKey ? -1 : 1;
  const nextIndex = (currentIndex + direction + availableTypes.length) % availableTypes.length;
  showQuestion(availableTypes[nextIndex]);
  writingQuestion.focus();
});

localizeWritingControls();
makeTypeFilters();
showQuestion();