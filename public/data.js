/* Curio content: modules, lessons, quiz, flashcards and prompt templates. */
window.CURIO_DATA = (() => {
  const modules = [
    {
      id: 'foundations',
      number: '01',
      label: 'Module 01 · Foundations',
      title: 'How AI works',
      description: 'Start with the big idea, then look inside learning and neural networks.'
    },
    {
      id: 'using',
      number: '02',
      label: 'Module 02 · Using AI well',
      title: 'Ask better. Check carefully.',
      description: 'Write prompts that give you useful answers, and build habits that keep your work honest.'
    },
    {
      id: 'living',
      number: '03',
      label: 'Module 03 · AI and you',
      title: 'Stay sharp. Stay safe.',
      description: 'See where bias and privacy fit in, and learn to question what AI produces.'
    }
  ];

  const lessons = [
    {
      id: 'what-is-ai',
      number: 1,
      module: 'foundations',
      title: 'What is AI, really?',
      summary: 'AI is not a robot brain. It is software that finds patterns and makes predictions. Here is how to spot it in your day.',
      minutes: 4,
      sections: [
        {
          heading: 'Software that learns to do a task',
          paragraphs: [
            'Artificial intelligence (AI) is a broad name for computer systems that do tasks we usually connect with human thinking: recognising a face, translating a sentence, recommending a video, or answering a question.',
            'Most AI you meet today is <strong>narrow AI</strong>. It is built for a limited job. A chess engine can beat a grandmaster, but it cannot write your history essay. A chatbot can explain a science idea, but it cannot drive you to school.'
          ]
        },
        {
          heading: 'You already use it more than you think',
          paragraphs: [
            'AI is behind many everyday tools. You may not see the technology, but you see its work:'
          ],
          bullets: [
            '<strong>Maps</strong> predict traffic and pick a route.',
            '<strong>Streaming and shopping apps</strong> learn what you might like next.',
            '<strong>Photo search</strong> recognises people, places, and objects in your pictures.',
            '<strong>Generative AI</strong> writes, draws, codes, or summarises when you give it a prompt.'
          ]
        },
        {
          heading: 'It predicts. It does not “know”.',
          paragraphs: [
            'It is tempting to think an AI “knows” things the way a person does. Usually, it does not. A model uses patterns from data to predict an output: the next word, the most likely label, the best move.',
            'That is why AI can be helpful and wrong at the same time. It can write a confident paragraph with a false fact inside. Treat an AI answer as a draft or a hint, not the final word.'
          ],
          callout: {
            label: 'Remember this',
            text: 'AI predicts. People decide. Check anything that matters.'
          }
        }
      ],
      takeaways: [
        'AI is software that does tasks linked to human thinking.',
        'Most AI today is narrow: it is strong at a specific task.',
        'AI finds patterns and predicts. It does not know facts like a person does.'
      ],
      check: {
        question: 'Which is the best example of narrow AI?',
        options: [
          'A system that plays only chess',
          'A robot with all human abilities',
          'A calculator that adds numbers',
          'A printed textbook'
        ],
        answer: 0,
        explain: 'Narrow AI is built for a limited task, such as playing chess. A calculator follows fixed rules and is not AI. A robot with all human abilities would be general AI, which does not exist yet.'
      }
    },
    {
      id: 'how-machines-learn',
      number: 2,
      module: 'foundations',
      title: 'How machines learn',
      summary: 'AI does not follow a giant rulebook. It learns from examples. See how data, training, and testing work together.',
      minutes: 5,
      sections: [
        {
          heading: 'From rules to examples',
          paragraphs: [
            'Older computer programs follow rules that people write: if the total is over 100, add a fee. Machine learning works differently. We show a computer many examples, and it finds the patterns itself.',
            'A spam filter is a simple example. It sees thousands of emails marked “spam” or “not spam”. Over time, it learns which words, links, and sender patterns point to spam.'
          ]
        },
        {
          heading: 'The three ingredients',
          paragraphs: [
            'Most machine learning uses the same basic loop:'
          ],
          bullets: [
            '<strong>Training data</strong> — the examples the model learns from.',
            '<strong>Training</strong> — the process of making guesses, checking the errors, and adjusting.',
            '<strong>Test data</strong> — new examples kept aside to check whether the model works on things it has not seen.'
          ],
          callout: {
            label: 'Practice and exam day',
            text: 'Think of practice questions. Training is like working through them with the answer key. Testing is the real exam. If you only practise the exact questions you already know, a new question can still catch you out.'
          }
        },
        {
          heading: 'Data shapes what the model learns',
          paragraphs: [
            'A model trained only on photos taken in daylight may fail on night photos. A model trained on one group of people may work less well for other groups. The data is not just fuel. It shapes what the model can see and what it misses.',
            'Good training data is relevant, varied, and checked for mistakes. Good testing uses examples the model has never seen before.'
          ],
          callout: {
            label: 'Two words to know',
            text: 'Training is practice. Inference is using what was learned. When a trained model answers you, that is inference.'
          }
        }
      ],
      takeaways: [
        'Machine learning finds patterns in examples instead of following only fixed rules.',
        'Training data teaches the model. Test data checks whether it works on new examples.',
        'Limited or careless data leads to gaps in what the model can do.'
      ],
      check: {
        question: 'Why do developers keep some data out of training?',
        options: [
          'To make training faster',
          'To check how well the model works on examples it has not seen',
          'To hide mistakes from users',
          'To give the model extra facts'
        ],
        answer: 1,
        explain: 'Test data shows whether the model can handle new examples. A model that only does well on its training data has not really learned to handle new situations.'
      }
    },
    {
      id: 'neural-networks',
      number: 3,
      module: 'foundations',
      title: 'Inside a neural network',
      summary: 'Neural networks sit inside many modern AI tools. Here is the basic idea, without the maths.',
      minutes: 4,
      sections: [
        {
          heading: 'Layers of connected units',
          paragraphs: [
            'A neural network is a model built from layers of connected units. Information passes from the input layer, through one or more hidden layers, to an output layer.',
            'Each connection has a <strong>weight</strong>. A weight is a number that says how strongly one signal affects the next one. When training starts, many weights are small random numbers.'
          ]
        },
        {
          heading: 'Learning means adjusting the weights',
          paragraphs: [
            'During training, the network makes a prediction. The system compares it with the correct answer and measures the error. Then it adjusts the weights a little to make the error smaller. Repeat this millions of times, and the network becomes better at the task.',
            'In an image model, early layers may pick up simple edges and colour patches. Deeper layers combine those signals into shapes, then into objects: “cat”, “bicycle”, “tree”. The model is not reading a description of a cat. It is turning numbers into a prediction.'
          ],
          callout: {
            label: 'Simple version',
            text: 'Inputs go in as numbers, get transformed step by step, and come out as a prediction.'
          }
        },
        {
          heading: 'Bigger is not the same as true',
          paragraphs: [
            'Large language models have billions of weights, also called parameters, and train on huge amounts of text. More parameters and more data can help a model handle language well. But size does not guarantee truth, fairness, or good judgement.',
            'A fluent answer can still be wrong. Lesson 4 shows how to ask better questions. Lesson 5 shows how to check the answers.'
          ]
        }
      ],
      takeaways: [
        'A neural network passes signals through layers of connected units.',
        'Weights shape the signals. Training adjusts them to reduce errors.',
        'Bigger models can do more, but they can still be wrong or unfair.'
      ],
      check: {
        question: 'What does a weight do in a neural network?',
        options: [
          'It stores facts as sentences.',
          'It locks the final answer in place.',
          'It shows how strongly one signal affects the next one.',
          'It measures the screen brightness.'
        ],
        answer: 2,
        explain: 'A weight is a number on a connection. Training changes the weights step by step so the network makes smaller errors.'
      }
    },
    {
      id: 'prompts-that-work',
      number: 4,
      module: 'using',
      title: 'Prompts that work',
      summary: 'A prompt is your brief. Better instructions give you better answers. Learn a simple recipe you can reuse in any subject.',
      minutes: 5,
      sections: [
        {
          heading: 'A prompt is a brief, not a wish',
          paragraphs: [
            'A <strong>prompt</strong> is the instruction or question you give an AI tool. “Tell me about cells” is a wish. It leaves the tool to guess the level, length, focus, and format. “Explain how a cell membrane controls what enters a cell” gives it something to aim at.'
          ]
        },
        {
          heading: 'Use the four-part recipe',
          paragraphs: [
            'Strong study prompts usually include four things:'
          ],
          bullets: [
            '<strong>Task</strong> — What do you want? Explain, quiz, plan, summarise, compare.',
            '<strong>Context</strong> — Who is it for, and what do you already know?',
            '<strong>Format</strong> — How should the answer look? Five bullets, a table, a short quiz.',
            '<strong>Limits</strong> — Length, level, and what to avoid.'
          ],
          compare: [
            {
              tone: 'weak',
              label: 'Too vague',
              text: '“Tell me about the water cycle.”'
            },
            {
              tone: 'strong',
              label: 'Clear brief',
              text: '“You are a geography tutor. Explain the water cycle to a 12-year-old in 5 short steps. Use one everyday example. Keep it under 120 words.”'
            }
          ],
          callout: {
            label: 'Why the second one works',
            text: 'The AI does not have to guess the level, length, or style. You can copy the same pattern for almost any subject.'
          }
        },
        {
          heading: 'Treat it like a conversation',
          paragraphs: [
            'Your first prompt does not have to be perfect. Read the answer, then ask for a change: “Make it simpler”, “Give me an example I can picture”, or “Ask me a question to check I understand.”',
            'You can also ask it to show its steps or name what it is unsure about. Then test yourself without looking. A prompt that makes you think is better than one that only gives you text to read.'
          ],
          callout: {
            label: 'Try it now',
            text: 'Open the Study Toolkit and build a prompt for a topic you are revising this week.'
          }
        }
      ],
      takeaways: [
        'A prompt is the brief you give an AI tool.',
        'Include the task, context, format, and limits you want.',
        'Follow up, ask for simpler wording, and always test yourself afterwards.'
      ],
      check: {
        question: 'Which prompt is most likely to give a useful study answer?',
        options: [
          '“Water cycle stuff.”',
          '“Tell me everything about everything.”',
          '“Explain the water cycle to a 12-year-old in 5 steps. Include one real-world example.”',
          '“Why is my teacher wrong about rain?”'
        ],
        answer: 2,
        explain: 'It names the task, the audience, the format, and the length. The others leave the AI to guess what you need.'
      }
    },
    {
      id: 'check-before-you-trust',
      number: 5,
      module: 'using',
      title: 'Check before you trust',
      summary: 'AI can sound sure and still be wrong. Build a quick checking habit that protects your grades and your understanding.',
      minutes: 5,
      sections: [
        {
          heading: 'Hallucinations sound confident',
          paragraphs: [
            'Generative AI predicts words that fit the pattern. It does not automatically look up each fact. So it can <strong>hallucinate</strong>: give an answer that is fluent and confident but false. It may invent a date, misquote a scientist, or create a citation for a book that does not exist.',
            'This is not a rare glitch. It is a result of how these systems work. The more specific the detail, the more carefully you should check it.'
          ]
        },
        {
          heading: 'The check-in-three habit',
          paragraphs: [
            'For any fact that will go into your work, use three quick checks:'
          ],
          bullets: [
            '<strong>Ask how it knows.</strong> Say: “Which parts of this are certain, and which could be wrong?”',
            '<strong>Find the original.</strong> Open the textbook, official website, or research paper yourself.',
            '<strong>Compare one more source.</strong> If two reliable sources disagree, dig deeper before you write or share.'
          ],
          callout: {
            label: 'A rule that saves marks',
            text: 'Never cite a source you have not opened, even if the AI described it perfectly. A search-enabled tool may give better links, but you still need to check them.'
          }
        },
        {
          heading: 'Tutor, not ghostwriter',
          paragraphs: [
            'AI is a strong study partner when it explains a tricky idea, quizzes you, or helps you plan revision. It becomes a problem when you submit its words as your own.',
            'Follow your school’s rules. Say when you used AI if you are asked. Make sure you can explain every idea in your own words.'
          ],
          callout: {
            label: 'The real test',
            text: 'If you cannot explain the answer without the AI open, you have not learned it yet.'
          }
        }
      ],
      takeaways: [
        'Generative AI can hallucinate: give confident answers that are false.',
        'Check important facts by finding the original source and comparing one more.',
        'Use AI to learn and practise. Do not hand in its words as your own.'
      ],
      check: {
        question: 'AI gives you a book title and author for your essay. What should you do first?',
        options: [
          'Rewrite the citation in different words.',
          'Find and open the book to confirm it exists.',
          'Ask the AI if it is sure.',
          'Put it in the essay without checking.'
        ],
        answer: 1,
        explain: 'AI can invent convincing citations. Opening the source yourself is the only way to confirm that it is real and says what the AI claims.'
      }
    },
    {
      id: 'bias-and-responsibility',
      number: 6,
      module: 'living',
      title: 'Bias, privacy and responsible use',
      summary: 'AI is made by people, from data made by people. Learn where bias comes from, how to protect your privacy, and how to spot deepfakes.',
      minutes: 5,
      sections: [
        {
          heading: 'AI reflects its data',
          paragraphs: [
            'AI systems learn from human data and are built by human teams. So they can repeat or amplify patterns in that data. This is <strong>bias</strong>: a tilt in the results that makes a system work better for some people than others.',
            'A voice assistant that struggles with certain accents, or a hiring tool that favours one type of CV, can both come from unrepresentative data or careless goals. Bias can enter through the data, the labels, the design, or the way people use the output. AI is not automatically neutral or fair.'
          ]
        },
        {
          heading: 'Your data is not a free sample',
          paragraphs: [
            'What you type into an AI tool may be stored, reviewed, or used to improve the product. The rules differ by company and by plan. Do not share your full name, address, phone number, passwords, health details, or private information about other people.',
            'Before you paste a long document, ask: would I be comfortable if this appeared on the classroom wall? If not, remove the private parts first.'
          ],
          callout: {
            label: 'Good prompt, private details',
            text: 'Share the idea or the question, not the person. “Help me revise photosynthesis” is safer than pasting your class list and full school timetable.'
          }
        },
        {
          heading: 'Deepfakes: pause before you share',
          paragraphs: [
            'A <strong>deepfake</strong> is a realistic fake image, audio clip, or video made with AI. It can make a public figure appear to say something they never said. Pause before you believe or share a shocking clip.',
            'Check who posted it first. Look for an original source. Search for the same claim from a reliable news outlet. Sometimes real evidence is wrongly called fake, so “Look at the source” is a better habit than “That looks fake to me”.'
          ],
          bullets: [
            'Who made this, and what do they gain?',
            'Who might be left out or harmed?',
            'Is there a human who can check or appeal the decision?'
          ],
          callout: {
            label: 'Before you share, ask',
            text: 'Who made this? What is the evidence? Who could be hurt?'
          }
        }
      ],
      takeaways: [
        'Bias can come from data, labels, design, or how a system is used.',
        'Keep private details out of AI tools. You do not know how they will be stored.',
        'Check the source of shocking media before you believe or share it.'
      ],
      check: {
        question: 'A beauty filter app works well on lighter skin tones but poorly on darker ones. What is the most likely cause?',
        options: [
          'The phone is too slow.',
          'The training data did not include enough variety of skin tones.',
          'Filters cannot use AI.',
          'The model was trained for too long.'
        ],
        answer: 1,
        explain: 'If the training data is not varied, the model learns patterns that work well only for the people it saw most. That is a data bias.'
      }
    }
  ];

  const quizQuestions = [
    {
      question: 'Which statement best describes most AI used today?',
      options: [
        'It understands the world like a human does.',
        'It is narrow: built to do a specific task well.',
        'It is always correct because it uses data.',
        'It can do any task without examples.'
      ],
      answer: 1,
      explanation: 'Most AI today is narrow AI. It is trained for a limited task, such as recommending a song or recognising a face.'
    },
    {
      question: 'A model performs very well on its training data but poorly on new examples. What does this suggest?',
      options: [
        'It learned too slowly.',
        'It did not generalise well to examples it has not seen.',
        'The test data had no patterns.',
        'It used too many test examples.'
      ],
      answer: 1,
      explanation: 'Doing well on practice examples is not enough. Test data checks whether the model can handle new situations.'
    },
    {
      question: 'What happens during the training of a neural network?',
      options: [
        'A person types facts into a database by hand.',
        'The test data is deleted to save space.',
        'The weights are adjusted to reduce prediction errors.',
        'The computer copies the answer key into its memory.'
      ],
      answer: 2,
      explanation: 'Training makes predictions, measures the error, and changes the weights a little to make the next prediction better.'
    },
    {
      question: 'Which prompt is strongest for a study session?',
      options: [
        '“Explain black holes.”',
        '“Explain black holes to a 15-year-old in 3 short paragraphs, using one everyday analogy.”',
        '“Tell me a lot about space.”',
        '“Black holes are confusing. Help.”'
      ],
      answer: 1,
      explanation: 'The second prompt names the audience, format, length, and style. The others leave the AI to guess.'
    },
    {
      question: 'What is an AI hallucination?',
      options: [
        'A false answer that sounds confident and convincing.',
        'A slow internet connection during a chat.',
        'A picture created by a camera app.',
        'A safety rule that blocks a question.'
      ],
      answer: 0,
      explanation: 'A hallucination is a confident answer that is false or made up. Always check important facts against reliable sources.'
    },
    {
      question: 'A friend sends you a shocking video of a politician. What is the best first step?',
      options: [
        'Share it quickly so others can decide.',
        'Assume it is real because it looks clear.',
        'Check who posted it and find the original clip before sharing.',
        'Reply with an AI-generated video of your own.'
      ],
      answer: 2,
      explanation: 'Deepfakes can look real. Pause and check the source before you believe or share a dramatic clip.'
    }
  ];

  const flashcards = [
    {
      id: 'ai',
      term: 'Artificial intelligence (AI)',
      definition: 'Computer systems that do tasks linked to human thinking, such as recognising images, understanding language, or making predictions.'
    },
    {
      id: 'machine-learning',
      term: 'Machine learning',
      definition: 'A way of building AI where a computer learns patterns from examples instead of following only fixed rules.'
    },
    {
      id: 'algorithm',
      term: 'Algorithm',
      definition: 'A step-by-step set of instructions that a computer follows to solve a problem.'
    },
    {
      id: 'training-data',
      term: 'Training data',
      definition: 'The examples a model learns from. The patterns in this data shape what the model can do.'
    },
    {
      id: 'model',
      term: 'Model',
      definition: 'The pattern-finding system produced by training. It turns new inputs into predictions or outputs.'
    },
    {
      id: 'neural-network',
      term: 'Neural network',
      definition: 'A model made of layers of connected units. Each connection has a weight that shapes the signal passing through.'
    },
    {
      id: 'llm',
      term: 'Large language model',
      definition: 'A large neural network trained on text to predict and generate language. Chatbots are built on large language models.'
    },
    {
      id: 'prompt',
      term: 'Prompt',
      definition: 'The instruction or question you give an AI tool. Clear context, task, and format lead to better answers.'
    },
    {
      id: 'token',
      term: 'Token',
      definition: 'A small chunk of text, such as a word or part of a word, that a language model reads and predicts.'
    },
    {
      id: 'hallucination',
      term: 'Hallucination',
      definition: 'A false or made-up statement that an AI gives with confidence. Always check facts and sources.'
    },
    {
      id: 'bias',
      term: 'Bias',
      definition: 'A tilt in an AI system’s results that makes it work better for some people than others. It often comes from data or design choices.'
    },
    {
      id: 'deepfake',
      term: 'Deepfake',
      definition: 'A realistic fake image, audio clip, or video made with AI. Check the source before you believe or share it.'
    }
  ];

  const promptLevels = ['Middle school', 'High school', 'University'];

  const promptTasks = [
    {
      id: 'explain',
      label: 'Explain simply',
      hint: 'A clear first explanation',
      icon: 'bulb'
    },
    {
      id: 'quiz',
      label: 'Quiz me',
      hint: '5 questions, one at a time',
      icon: 'quiz'
    },
    {
      id: 'plan',
      label: 'Study plan',
      hint: 'A 5-day revision plan',
      icon: 'plan'
    },
    {
      id: 'notes',
      label: 'Review notes',
      hint: 'Find gaps in your notes',
      icon: 'notes'
    }
  ];

  const promptTemplates = {
    explain: (topic, level) => `You are a patient study coach. Explain ${topic} to me at ${level} level.

1. Start with a one-sentence definition in plain language.
2. Give one everyday analogy.
3. Break the idea into 3 short points.
4. End with one question to check my understanding. Wait for my answer before giving feedback.

If you are unsure about a fact, say so. Do not invent facts or sources.`,
    quiz: (topic, level) => `You are a patient study coach. Quiz me on ${topic} at ${level} level.

- Ask 5 questions, one at a time.
- Wait for my answer before giving feedback.
- Mix recall questions with questions that check understanding.
- After each answer, explain what was right or wrong in 1 to 2 sentences.
- Finish with a short list of what I should review.

If you are unsure about a fact, say so. Do not invent facts or sources.`,
    plan: (topic, level) => `You are a patient study coach. Build me a 5-day revision plan for ${topic} at ${level} level.

- Use 20-minute sessions.
- Give one active task per day, such as recall, practice questions, or explaining each idea from memory.
- Add a short self-check at the end of each day.
- Keep each day to 3 steps or fewer.

If you are unsure about a fact, say so. Do not invent facts or sources.`,
    notes: (topic, level) => `You are a patient study coach. Help me review my notes on ${topic} at ${level} level.

- Wait: I will paste my notes next.
- Then give 5 short bullet points in simple study language.
- List 3 questions I should be able to answer without notes.
- Point out anything in my notes that is unclear or missing.

Do not add facts that are not in my notes unless you label them clearly. If you are unsure, say so.`
  };

  return { modules, lessons, quizQuestions, flashcards, promptLevels, promptTasks, promptTemplates };
})();
