import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Lazy init the Gemini client to avoid crashing if the API key is temporarily empty
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("GEMINI_API_KEY is not set. EduConnect Togo will run in mock AI fallback mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || 'MOCK_KEY_TILL_CONFIGURED',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. HEALTHCHECK
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    api_configured: !!process.env.GEMINI_API_KEY
  });
});

// 2. AI QUIZ GENERATOR ENDPOINT
app.post('/api/ai/generate-quiz', async (req, res) => {
  const { subject, classLevel, theme, numberOfQuestions = 3, questionType = 'QCM' } = req.body;

  if (!subject || !classLevel) {
    return res.status(400).json({ error: 'La matière et la classe sont obligatoires.' });
  }

  // If there's no API key, return a mock response that matches structural patterns
  if (!process.env.GEMINI_API_KEY) {
    const mockQuestions = [
      {
        type: questionType,
        prompt: `[Mode Démo] Question 1 sur "${theme || 'Général'}" pour la classe de ${classLevel} en ${subject}`,
        options: questionType === 'QCM' ? ['Option A correcte', 'Option B incorrecte', 'Option C incorrecte', 'Option D'] : questionType === 'TRUE_FALSE' ? ['Vrai', 'Faux'] : undefined,
        correctAnswer: questionType === 'QCM' ? 'Option A correcte' : questionType === 'TRUE_FALSE' ? 'Vrai' : 'Ma réponse',
        explanation: 'Explication pédagogique simulée en mode hors-ligne pour la démonstration.',
        points: 4
      },
      {
        type: questionType,
        prompt: `[Mode Démo] Question 2 sur l'assimilation du cours de ${subject} (${classLevel})`,
        options: questionType === 'QCM' ? ['Réponse 1', 'Réponse 2 correcte', 'Réponse 3', 'Réponse 4'] : questionType === 'TRUE_FALSE' ? ['Vrai', 'Faux'] : undefined,
        correctAnswer: questionType === 'QCM' ? 'Réponse 2 correcte' : questionType === 'TRUE_FALSE' ? 'Faux' : 'Deuxième réponse',
        explanation: 'Explication du concept clé selon les instructions du programme scolaire togolais.',
        points: 4
      }
    ];
    return res.json({ questions: mockQuestions.slice(0, numberOfQuestions), demo: true });
  }

  try {
    const ai = getAiClient();
    const prompt = `Génère exactement ${numberOfQuestions} questions de type "${questionType}" sur le thème suivant : "${theme || 'Introduction générale'}".
La matière concernée est : "${subject}".
Le niveau scolaire est : "${classLevel}".
Ces questions s'inscrivent strictement dans le programme officiel de la République du Togo (Lycée/Collège, Enseignement Général ou Technique).
Remplis les explications avec des termes clairs, encourageants et didactiques.

Instructions spécifiques pour le type :
- QCM: Fournis "options" avec exactement 4 choix possibles. L'un d'eux doit correspondre à "correctAnswer" mot pour mot.
- TRUE_FALSE: "options" doit avoir exactement ["Vrai", "Faux"]. "correctAnswer" doit être soit "Vrai" soit "Faux".
- SHORT_ANSWER / GAP_FILL: Pas besoin de "options". La "correctAnswer" doit être concise (un mot ou une formule courte).

Renvoie la réponse sous forme de tableau JSON strict conforme au schéma requis.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              description: 'Liste des questions générées',
              items: {
                type: Type.OBJECT,
                properties: {
                  prompt: {
                    type: Type.STRING,
                    description: 'La question ou consigne à destination de l\'élève'
                  },
                  type: {
                    type: Type.STRING,
                    description: 'Doit correspondre exactement à QCM, TRUE_FALSE, SHORT_ANSWER ou GAP_FILL'
                  },
                  options: {
                    type: Type.ARRAY,
                    description: 'Les choix disponibles (uniquement pour QCM et TRUE_FALSE). Laisse vide pour SHORT_ANSWER et GAP_FILL.',
                    items: { type: Type.STRING }
                  },
                  correctAnswer: {
                    type: Type.STRING,
                    description: 'La réponse exacte attendue (pour QCM, elle doit matcher exactement un des éléments de options)'
                  },
                  explanation: {
                    type: Type.STRING,
                    description: 'L\'explication pédagogique montrant pourquoi cette réponse est correcte et rappelant un point de cours'
                  },
                  points: {
                    type: Type.INTEGER,
                    description: 'Le barème par défaut (généralement 4 ou 5)'
                  }
                },
                required: ['prompt', 'type', 'correctAnswer', 'explanation', 'points']
              }
            }
          },
          required: ['questions']
        }
      }
    });

    const output = response.text ? response.text.trim() : '';
    const parsed = JSON.parse(output);
    res.json(parsed);
  } catch (error: any) {
    console.error('Erreur lors de la génération IA du quiz:', error);
    res.status(500).json({
      error: 'Échec de la génération automatique par l\'assistant IA.',
      details: error.message
    });
  }
});

// 3. PEDAGOGICAL AI CHOTBOT ASSISTANT
app.post('/api/ai/chat', async (req, res) => {
  const { messages, userRole, userData } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Historique des messages non fourni.' });
  }

  // Off-line mode if no API key is specified
  if (!process.env.GEMINI_API_KEY) {
    const lastUserMessage = messages[messages.length - 1]?.text || 'Bonjour';
    let reply = `[Assistant EduConnect Togo - Mode Démo]\n\nJe suis l'assistant IA de l'établissement.\nPour vous répondre de manière contextualisée avec l'API Gemini, veuillez configurer la clé **GEMINI_API_KEY** dans le menu Secrets d’AI Studio.\n\nEn tant qu'élève de **${userData?.classLevel || 'Seconde'} - ${userData?.series || 'Général'}**, je peux vous aider à formuler des exercices en **${userData?.subjectTaught || 'Mathématiques ou Comptabilité'}** ou à corriger vos fiches de cours !`;
    return res.json({ text: reply, demo: true });
  }

  try {
    const ai = getAiClient();
    
    // Set system instructions based on roles to customize the agent
    let systemInstruction = `Tu es l'Intelligence Artificielle Pédagogique Intégrée nommée "EduConnect AI" du LYCÉE HEDZRANAWOE (Lomé, Togo).
Ton rôle est d'accompagner de façon exemplaire, bienveillante et hautement rigoureuse les élèves et enseignants togolais.
Tu es un expert du programme d'enseignement officiel togolais, incluant les matières générales (Maths, Physique-Chimie, SVT, Philosophie, Français, Histoire-Géographie, Anglais) et l'Enseignement Technique (Comptabilité SYSCOHADA, Informatique, Génie TI).

Informations sur l'interlocuteur actuel :
- Rôle du compte : ${userRole || 'Élève'}
- Prénom/Nom : ${userData?.firstName || ''} ${userData?.lastName || ''}
- Établissement : Lycée Hedzranawoe / Établissements techniques du Togo
- Caractéristiques académiques : Classe de ${userData?.classLevel || 'Non spécifiée'}, Série : ${userData?.series || 'Général'}, Matière préférée/fondamentale : ${userData?.subjectTaught || 'Mathématiques'}.

Directives :
1. Réponds toujours avec courtoisie en encourageant ton interlocuteur (utilise éventuellement l'expression togolaise amicale "Bonne étude" ou félicite-les par un "Excellent parcours").
2. Si c'est un enseignant, aide-le à structurer ses fiches de cours, à rédiger des sujets d'évaluation conformes au format BAC ou BEPC togolais, ou à formuler des barèmes de correction.
3. Si c'est un élève, ne lui donne JAMAIS directement la réponse brute à ses devoirs ! Guide-le pas à pas en lui expliquant le raisonnement et les formules scientifiques appropriées.
4. Explique clairement en français de manière élégante et structurée avec du formatage Markdown pour une mise en page soignée.`;

    const chatHistory = messages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: chatHistory,
      config: {
        systemInstruction,
        temperature: 0.7
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Erreur lors du chat pédagogique:', error);
    res.status(500).json({
      error: 'Échec de la connexion avec le tuteur intelligent AI.',
      details: error.message
    });
  }
});

// 4. VITE SERVER INTEGRATION (DEV VS PRODUCTION)
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduConnect Togo Server running on http://localhost:${PORT}`);
  });
}

startServer();
