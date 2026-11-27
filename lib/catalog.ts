export type Word = { id: string; term: string; pronunciation: string; type: string; meaning: string; example: string };
export type Lesson = { id: string; title: string; subtitle: string; category: "Vocabulary" | "Grammar" | "Expressions" | "Pronunciation" | "Reading"; level: string; color: string; image: string; minutes: number; words: Word[]; article?: string[] };

const words = (rows: string[][]): Word[] => rows.map(([term, pronunciation, type, meaning, example]) => ({ id: term.toLowerCase().replace(/[^a-z0-9]+/g, "-"), term, pronunciation, type, meaning, example }));

export const lessons: Lesson[] = [
  { id: "everyday-essentials", title: "Everyday essentials", subtitle: "Small words. A great beginning.", category: "Vocabulary", level: "A1", color: "blue", image: "bg_vocab_most_common.png", minutes: 5, words: words([
    ["Hello", "/həˈləʊ/", "exclamation", "A friendly greeting when you meet someone.", "Hello! It is lovely to meet you."],
    ["Discover", "/dɪˈskʌvə/", "verb", "To find or learn something for the first time.", "We discover something new every day."],
    ["Journey", "/ˈdʒɜːni/", "noun", "An act of traveling from one place to another.", "Every journey begins with a single step."],
    ["Together", "/təˈɡeðə/", "adverb", "With another person or other people.", "We learn better together."],
    ["Remember", "/rɪˈmembə/", "verb", "To keep a fact or experience in your mind.", "I remember my first English lesson."],
    ["Wonderful", "/ˈwʌndəfəl/", "adjective", "Very good or extremely enjoyable.", "What a wonderful day to learn something!"]
  ]) },
  { id: "around-the-world", title: "Around the world", subtitle: "Feel at home, wherever you go.", category: "Vocabulary", level: "A2", color: "mint", image: "bg_vocab_topic_related.png", minutes: 6, words: words([
    ["Destination", "/ˌdestɪˈneɪʃən/", "noun", "The place where someone is going.", "Our final destination is London."],
    ["Explore", "/ɪkˈsplɔː/", "verb", "To travel through a place to learn about it.", "Let us explore the old city."],
    ["Passport", "/ˈpɑːspɔːt/", "noun", "An official document used to travel to other countries.", "Keep your passport in a safe place."],
    ["Departure", "/dɪˈpɑːtʃə/", "noun", "The act or time of leaving a place.", "Our departure is at nine in the morning."],
    ["Accommodation", "/əˌkɒməˈdeɪʃən/", "noun", "A place to stay while traveling.", "We booked accommodation near the beach."],
    ["Itinerary", "/aɪˈtɪnərəri/", "noun", "A plan of the places to visit on a trip.", "The itinerary includes three beautiful cities."]
  ]) },
  { id: "people-and-feelings", title: "People & feelings", subtitle: "Find the words for how you feel.", category: "Vocabulary", level: "A2", color: "peach", image: "bg_vocab_categorized.png", minutes: 5, words: words([
    ["Grateful", "/ˈɡreɪtfəl/", "adjective", "Feeling thankful for something.", "I am grateful for your help."],
    ["Curious", "/ˈkjʊəriəs/", "adjective", "Wanting to know or learn more.", "Children are naturally curious."],
    ["Confident", "/ˈkɒnfɪdənt/", "adjective", "Feeling sure about your abilities.", "Practice helps me feel confident."],
    ["Thoughtful", "/ˈθɔːtfəl/", "adjective", "Showing care for other people's feelings.", "It was thoughtful of you to call."],
    ["Delighted", "/dɪˈlaɪtɪd/", "adjective", "Feeling very happy about something.", "She was delighted to see her friend."],
    ["Patient", "/ˈpeɪʃənt/", "adjective", "Able to wait calmly without getting upset.", "A good teacher is patient."]
  ]) },
  { id: "work-and-ideas", title: "Work & big ideas", subtitle: "Make yourself understood at work.", category: "Vocabulary", level: "B1", color: "lavender", image: "bg_vocab_proficiency_tests.png", minutes: 7, words: words([
    ["Collaborate", "/kəˈlæbəreɪt/", "verb", "To work together to achieve something.", "Our teams collaborate on new projects."],
    ["Deadline", "/ˈdedlaɪn/", "noun", "The latest time by which a task must be finished.", "The deadline for the report is Friday."],
    ["Opportunity", "/ˌɒpəˈtjuːnəti/", "noun", "A chance to do something useful or enjoyable.", "This is an opportunity to learn."],
    ["Achieve", "/əˈtʃiːv/", "verb", "To succeed in reaching a goal.", "You can achieve your goals with practice."],
    ["Feedback", "/ˈfiːdbæk/", "noun", "Information about how well something was done.", "Your feedback helps us improve."],
    ["Perspective", "/pəˈspektɪv/", "noun", "A particular way of thinking about something.", "Travel gives you a new perspective."]
  ]) },
  { id: "present-simple", title: "The present simple", subtitle: "Talk about your everyday world.", category: "Grammar", level: "A1", color: "lavender", image: "bg_collection_grammar.png", minutes: 5, article: ["Use the present simple for habits, routines, and facts: I learn English every day. Water boils at 100°C.", "With he, she, and it, add -s or -es to the verb: She reads. He watches. For consonant + y, change y to -ies: She studies.", "For negatives, use do not (don't) or does not (doesn't) + the base verb: I don't drink coffee. She doesn't work on Sundays.", "For questions, use Do or Does before the subject: Do you speak English? Does he live here?"], words: words([
    ["She reads every day.", "", "example", "A present simple sentence about a habit.", "Use the -s ending with she."],
    ["They do not work on Sundays.", "", "example", "A negative present simple sentence.", "Use do not with they."],
    ["Does he speak English?", "", "example", "A present simple question.", "Use does with he and the base form speak."]
  ]) },
  { id: "past-simple", title: "Stories from yesterday", subtitle: "Your introduction to the past simple.", category: "Grammar", level: "A2", color: "mint", image: "bg_collection_grammar.png", minutes: 6, article: ["Use the past simple to describe finished actions: Yesterday, I visited a friend.", "For regular verbs, add -ed: walk → walked, play → played. For verbs ending in e, add -d: live → lived.", "Some verbs have irregular past forms: go → went, see → saw, have → had. Learn them with example sentences.", "Use did not + base verb for negatives, and Did + subject + base verb for questions: I did not go. Did you see her?"], words: words([
    ["I visited a friend.", "", "example", "A completed action using a regular past verb.", "Visit becomes visited."],
    ["She went to the park.", "", "example", "A completed action using an irregular past verb.", "Go becomes went."],
    ["Did you enjoy the trip?", "", "example", "A question about a finished action.", "Did is followed by the base verb enjoy."]
  ]) },
  { id: "everyday-idioms", title: "More than words", subtitle: "Everyday English idioms, explained.", category: "Expressions", level: "B1", color: "peach", image: "bg_collection_idioms.png", minutes: 5, words: words([
    ["Break the ice", "", "idiom", "To help people feel comfortable in a new situation.", "She told a funny story to break the ice."],
    ["A piece of cake", "", "idiom", "Something that is very easy to do.", "The test was a piece of cake."],
    ["Under the weather", "", "idiom", "Feeling slightly ill.", "I am feeling a little under the weather."],
    ["Once in a blue moon", "", "idiom", "Very rarely; almost never.", "We eat at that restaurant once in a blue moon."]
  ]) },
  { id: "clear-sounds", title: "Sounds good!", subtitle: "Make your English a little clearer.", category: "Pronunciation", level: "A1", color: "blue", image: "bg_collection_pronunciation.png", minutes: 4, article: ["English spelling and pronunciation do not always match. Listen to a word, notice its stressed syllable, and say it out loud.", "The /θ/ sound in thoughtful is made by placing your tongue gently between your teeth and blowing air. Keep your voice off.", "In /ð/, as in together, use the same tongue position and turn your voice on. Put a hand on your throat to feel the vibration.", "Use the speaker button to hear examples. Voice availability depends on your browser and device."], words: words([
    ["Think", "/θɪŋk/", "verb", "To use your mind to form an idea.", "Think about what you would like to learn."],
    ["Together", "/təˈɡeðə/", "adverb", "With another person or other people.", "Let us practice together."],
    ["World", "/wɜːld/", "noun", "The earth and all its people and places.", "Languages connect us to the world."]
  ]) },
  { id: "a-new-beginning", title: "A new beginning", subtitle: "A short story about a small adventure.", category: "Reading", level: "A2", color: "mint", image: "bg_collection_reading.png", minutes: 5, article: ["On Monday morning, Maya arrived in a new city. She carried a small bag and a notebook full of English words. Everything felt unfamiliar, but she was curious.", "At a café near the station, she ordered a cup of tea. 'Is this your first day here?' asked the woman behind the counter. Maya smiled and said yes.", "The woman drew a little map on a piece of paper. She marked a park, a library, and her favorite bookshop. 'A good journey starts with a little kindness,' she said.", "That evening, Maya wrote three new words in her notebook: curious, kindness, and beginning. The city already felt a little more like home."], words: words([
    ["Unfamiliar", "/ˌʌnfəˈmɪliə/", "adjective", "Not known or recognized from past experience.", "Everything in the new city felt unfamiliar."],
    ["Kindness", "/ˈkaɪndnəs/", "noun", "The quality of being friendly and helpful.", "A little kindness can make a big difference."],
    ["Beginning", "/bɪˈɡɪnɪŋ/", "noun", "The start of something.", "Every day is a new beginning."]
  ]) }
];

export const dictionary = Array.from(new Map(lessons.filter(l => l.category !== "Grammar").flatMap(l => l.words).map(w => [w.id, w])).values());
export const categories = ["All", "Vocabulary", "Grammar", "Expressions", "Pronunciation", "Reading"] as const;
export type Profile = { id: string; name: string; email: string; nativeLanguage: string; learningLanguage: string; dailyGoal: number; savedWords: string[]; completedLessons: string[]; activity: { date: string; lessons: string[] }[] };
