import { useState, useEffect } from 'react';
import { Brain, Puzzle, Smile, Music, Image, Lightbulb, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../components/ui/card.jsx';
import { Button } from '../components/ui/button.jsx';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs.jsx';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter as DialogFooterComponent } from '../components/ui/dialog.jsx';
import { Input } from '../components/ui/input.jsx';
import { Textarea } from '../components/ui/textarea.jsx';
import { Label } from '../components/ui/label.jsx';
import { useToast } from '../components/ui/use-toast.js';

const affirmations = [
  "I am calm and at peace.",
  "I choose to be happy today.",
  "I am strong and resilient.",
  "I am grateful for the good things in my life.",
  "I embrace new experiences with an open mind.",
  "I am loved and appreciated.",
  "I am capable of handling any challenge.",
  "Every day is a new beginning."
];

const relaxingMusic = [
  { id: 1, title: "Peaceful Piano", url: "https://www.youtube.com/embed/9Q634rbsypE?si=EXAMPLE", description: "Soothing piano melodies for relaxation." },
  { id: 2, title: "Nature Sounds", url: "https://www.youtube.com/embed/foret-sons-calmes-pour-dormir-etudier-se-detendre-mediter-asmr-binaural-beats-10-heures-gKk9x9qA0Lw?si=EXAMPLE", description: "Calming sounds of nature, like rain or forests." },
  { id: 3, title: "Ambient Meditation", url: "https://www.youtube.com/embed/meditation-relax-music-omnoi-ASMR-binaural-beats-10-heures-qYg0M0g0M0M?si=EXAMPLE", description: "Gentle ambient music for meditation and focus." }
];

const brainGames = [
  { id: 'sudoku', name: 'Sudoku', description: 'Classic number puzzle game.', icon: <Puzzle className="h-8 w-8 text-blue-500" /> },
  { id: 'memory', name: 'Memory Cards', description: 'Test your memory by matching pairs.', icon: <Brain className="h-8 w-8 text-green-500" /> },
  { id: 'quiz', name: 'General Knowledge Quiz', description: 'Fun questions to keep your mind sharp.', icon: <Lightbulb className="h-8 w-8 text-yellow-500" /> }
];

const MentalWellnessPage = () => {
  const [currentAffirmation, setCurrentAffirmation] = useState(affirmations[0]);
  const [happyMemories, setHappyMemories] = useState(() => {
    const saved = localStorage.getItem('happyMemories');
    return saved ? JSON.parse(saved) : [];
  });
  const [isMemoryFormOpen, setIsMemoryFormOpen] = useState(false);
  const [newMemory, setNewMemory] = useState({ title: '', description: '', image_url: '' });
  
  // Game states
  const [activeGame, setActiveGame] = useState(null);
  const [sudokuBoard, setSudokuBoard] = useState(Array(9).fill().map(() => Array(9).fill(0)));
  const [memoryCards, setMemoryCards] = useState([]);
  const [flippedCards, setFlippedCards] = useState([]);
  const [matchedCards, setMatchedCards] = useState([]);
  const quizQuestions = [
    { question: "What is the capital of France?", options: ["London", "Berlin", "Paris", "Madrid"], answer: 2 },
    { question: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], answer: 1 },
    { question: "How many continents are there?", options: ["5", "6", "7", "8"], answer: 2 }
  ];
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentAffirmation(affirmations[Math.floor(Math.random() * affirmations.length)]);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAddMemory = () => {
    if (!newMemory.title) {
      toast({ title: "Title Required", description: "Please add a title for your memory.", variant: "destructive" });
      return;
    }
    const memoryToAdd = { ...newMemory, id: Date.now() };
    const updatedMemories = [...happyMemories, memoryToAdd];
    setHappyMemories(updatedMemories);
    localStorage.setItem('happyMemories', JSON.stringify(updatedMemories));
    setIsMemoryFormOpen(false);
    setNewMemory({ title: '', description: '', image_url: '' });
    toast({ title: "Memory Added!", description: "Your happy memory has been saved." });
  };

  const handleDeleteMemory = (id) => {
    const updatedMemories = happyMemories.filter(mem => mem.id !== id);
    setHappyMemories(updatedMemories);
    localStorage.setItem('happyMemories', JSON.stringify(updatedMemories));
    toast({ title: "Memory Removed", description: "The memory has been deleted." });
  };

  // Game functions
  const openGame = (gameId) => {
    setActiveGame(gameId);
    
    // Initialize game-specific state
    if (gameId === 'sudoku') {
      initializeSudoku();
    } else if (gameId === 'memory') {
      initializeMemoryGame();
    } else if (gameId === 'quiz') {
      setCurrentQuestion(0);
      setScore(0);
      setSelectedOption(null);
    }
  };

  const closeGame = () => {
    setActiveGame(null);
  };

  // Sudoku functions
  const initializeSudoku = () => {
    // Simple Sudoku board initialization (in a real app, you'd generate a proper puzzle)
    const newBoard = [
      [5, 3, 0, 0, 7, 0, 0, 0, 0],
      [6, 0, 0, 1, 9, 5, 0, 0, 0],
      [0, 9, 8, 0, 0, 0, 0, 6, 0],
      [8, 0, 0, 0, 6, 0, 0, 0, 3],
      [4, 0, 0, 8, 0, 3, 0, 0, 1],
      [7, 0, 0, 0, 2, 0, 0, 0, 6],
      [0, 6, 0, 0, 0, 0, 2, 8, 0],
      [0, 0, 0, 4, 1, 9, 0, 0, 5],
      [0, 0, 0, 0, 8, 0, 0, 7, 9]
    ];
    setSudokuBoard(newBoard);
  };

  const handleSudokuChange = (row, col, value) => {
    const newBoard = [...sudokuBoard];
    newBoard[row][col] = value === '' ? 0 : Math.max(0, Math.min(9, parseInt(value) || 0));
    setSudokuBoard(newBoard);
  };

  // Memory game functions
  const initializeMemoryGame = () => {
    const symbols = ['🌟', '❤️', '🧠', '🎯', '🎵', '🎨'];
    const pairs = [...symbols, ...symbols];
    const shuffled = [...pairs].sort(() => Math.random() - 0.5);
    
    const cards = shuffled.map((symbol, index) => ({
      id: index,
      symbol,
      isFlipped: false,
      isMatched: false
    }));
    
    setMemoryCards(cards);
    setFlippedCards([]);
    setMatchedCards([]);
  };

  const handleCardClick = (id) => {
    // Don't process if card is already flipped or matched
    if (flippedCards.includes(id) || matchedCards.includes(id)) return;
    
    const newFlipped = [...flippedCards, id];
    setFlippedCards(newFlipped);
    
    // Check for match when two cards are flipped
    if (newFlipped.length === 2) {
      const [firstId, secondId] = newFlipped;
      const firstCard = memoryCards.find(card => card.id === firstId);
      const secondCard = memoryCards.find(card => card.id === secondId);
      
      if (firstCard.symbol === secondCard.symbol) {
        // Match found
        setMatchedCards([...matchedCards, firstId, secondId]);
        setFlippedCards([]);
        
        // Check if game is complete
        if (matchedCards.length + 2 === memoryCards.length) {
          toast({ title: "Congratulations!", description: "You've matched all pairs!" });
        }
      } else {
        // No match, flip cards back after delay
        setTimeout(() => {
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  // Quiz functions
  const handleQuizAnswer = (selectedIndex) => {
    setSelectedOption(selectedIndex);
    
    // Check if answer is correct
    if (selectedIndex === quizQuestions[currentQuestion].answer) {
      setScore(score + 1);
    }
    
    // Move to next question or end game
    setTimeout(() => {
      if (currentQuestion < quizQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedOption(null);
      } else {
        // Game completed
        toast({ 
          title: "Quiz Completed!", 
          description: `Your score: ${score + (selectedIndex === quizQuestions[currentQuestion].answer ? 1 : 0)}/${quizQuestions.length}` 
        });
      }
    }, 1000);
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold flex items-center">
          <Smile className="mr-3 h-8 w-8 text-yellow-500" />
          Mental Wellness & Entertainment
        </h1>
        <p className="text-gray-600 mt-1">Activities to keep your mind active, positive, and engaged.</p>
      </header>

      <Card className="bg-yellow-50 border-yellow-200">
        <CardHeader>
          <CardTitle className="text-yellow-700">Positive Affirmation</CardTitle>
        </CardHeader>
        <CardContent>
          <motion.p
            key={currentAffirmation}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xl text-yellow-800 text-center italic"
          >
            "{currentAffirmation}"
          </motion.p>
        </CardContent>
      </Card>

      <Tabs defaultValue="games" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="games" className="text-base"><Puzzle className="mr-2 h-5 w-5" />Brain Games</TabsTrigger>
          <TabsTrigger value="music" className="text-base"><Music className="mr-2 h-5 w-5" />Relaxing Music</TabsTrigger>
          <TabsTrigger value="memories" className="text-base"><Image className="mr-2 h-5 w-5" />Happy Memories</TabsTrigger>
        </TabsList>

        <TabsContent value="games" className="mt-6">
          <div className="grid md:grid-cols-3 gap-6">
            {brainGames.map((game) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="h-full flex flex-col text-center hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="mx-auto mb-2">{game.icon}</div>
                    <CardTitle>{game.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-gray-600 text-sm">{game.description}</p>
                  </CardContent>
                  <CardFooter>
                    <Button className="w-full" onClick={() => openGame(game.id)}>Play Game</Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="music" className="mt-6">
          <div className="grid md:grid-cols-3 gap-6">
            {relaxingMusic.map((track) => (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="h-full flex flex-col">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Music className="mr-2 h-5 w-5 text-indigo-500" />
                      {track.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-grow">
                    <p className="text-gray-600 text-sm mb-3">{track.description}</p>
                    <div className="aspect-video bg-gray-200 rounded-md overflow-hidden">
                      <iframe 
                        width="100%" 
                        height="100%" 
                        src={track.url}
                        title={track.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                        allowFullScreen
                        className="border-0"
                      ></iframe>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="memories" className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Your Happy Memories</h2>
            <Button onClick={() => setIsMemoryFormOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Memory
            </Button>
          </div>
          {happyMemories.length === 0 ? (
            <Card className="text-center py-8 bg-gray-50">
              <CardContent>
                <Image className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                <p className="text-gray-600">No happy memories added yet. Add a photo and a note to cherish your special moments.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {happyMemories.map((memory) => (
                <motion.div
                  key={memory.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <Card className="h-full flex flex-col">
                    {memory.image_url ? (
                      <div className="aspect-video bg-gray-200 rounded-t-md overflow-hidden">
                        <img src={memory.image_url} alt={memory.title} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="aspect-video bg-gray-100 rounded-t-md flex items-center justify-center">
                        <Image className="h-16 w-16 text-gray-300" />
                      </div>
                    )}
                    <CardHeader>
                      <CardTitle>{memory.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                      <p className="text-gray-600 text-sm">{memory.description}</p>
                    </CardContent>
                    <CardFooter>
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteMemory(memory.id)}>Delete</Button>
                    </CardFooter>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isMemoryFormOpen} onOpenChange={setIsMemoryFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add a Happy Memory</DialogTitle>
            <DialogDescription>
              Share a photo and a note about a moment you cherish.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="memory-title">Title</Label>
              <Input id="memory-title" value={newMemory.title} onChange={(e) => setNewMemory({...newMemory, title: e.target.value})} placeholder="e.g., Granddaughter's Birthday" />
            </div>
            <div>
              <Label htmlFor="memory-description">Description (Optional)</Label>
              <Textarea id="memory-description" value={newMemory.description} onChange={(e) => setNewMemory({...newMemory, description: e.target.value})} placeholder="A short note about this memory" />
            </div>
            <div>
              <Label htmlFor="memory-image_url">Image URL (Optional)</Label>
              <Input id="memory-image_url" value={newMemory.image_url} onChange={(e) => setNewMemory({...newMemory, image_url: e.target.value})} placeholder="Link to your photo (e.g., from Unsplash)" />
            </div>
          </div>
          <DialogFooterComponent>
            <Button variant="outline" onClick={() => setIsMemoryFormOpen(false)}>Cancel</Button>
            <Button onClick={handleAddMemory}>Add Memory</Button>
          </DialogFooterComponent>
        </DialogContent>
      </Dialog>

      {/* Sudoku Game Modal */}
      <Dialog open={activeGame === 'sudoku'} onOpenChange={(open) => !open && closeGame()}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Sudoku</DialogTitle>
            <DialogDescription>Fill the grid so that every row, column, and 3x3 box contains the numbers 1-9.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-9 gap-1 mb-4">
            {sudokuBoard.map((row, rowIndex) => 
              row.map((cell, colIndex) => (
                <Input
                  key={`${rowIndex}-${colIndex}`}
                  type="number"
                  min="1"
                  max="9"
                  value={cell === 0 ? '' : cell}
                  onChange={(e) => handleSudokuChange(rowIndex, colIndex, e.target.value)}
                  className={`w-8 h-8 text-center p-0 ${
                    (rowIndex % 3 === 0 && rowIndex !== 0) && (colIndex % 3 === 0 && colIndex !== 0) 
                      ? 'border-l-2 border-t-2 border-gray-800' 
                      : rowIndex % 3 === 0 && rowIndex !== 0 
                        ? 'border-t-2 border-gray-800' 
                        : colIndex % 3 === 0 && colIndex !== 0 
                          ? 'border-l-2 border-gray-800' 
                          : ''
                  }`}
                  disabled={cell !== 0 && sudokuBoard[rowIndex][colIndex] !== 0}
                />
              ))
            )}
          </div>
          <DialogFooterComponent>
            <Button variant="outline" onClick={closeGame}>Close</Button>
            <Button onClick={initializeSudoku}>New Game</Button>
          </DialogFooterComponent>
        </DialogContent>
      </Dialog>

      {/* Memory Cards Game Modal */}
      <Dialog open={activeGame === 'memory'} onOpenChange={(open) => !open && closeGame()}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Memory Cards</DialogTitle>
            <DialogDescription>Find matching pairs of cards. Click on cards to flip them.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-4 gap-4 my-4">
            {memoryCards.map((card) => (
              <Card 
                key={card.id}
                className={`aspect-square flex items-center justify-center cursor-pointer transition-all duration-300 ${
                  flippedCards.includes(card.id) || matchedCards.includes(card.id) 
                    ? 'bg-blue-100' 
                    : 'bg-blue-500 text-white'
                } ${matchedCards.includes(card.id) ? 'opacity-50' : ''}`}
                onClick={() => handleCardClick(card.id)}
              >
                <CardContent className="p-0">
                  {(flippedCards.includes(card.id) || matchedCards.includes(card.id)) ? (
                    <span className="text-2xl">{card.symbol}</span>
                  ) : (
                    <span className="text-2xl">?</span>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
          <DialogFooterComponent>
            <Button variant="outline" onClick={closeGame}>Close</Button>
            <Button onClick={initializeMemoryGame}>New Game</Button>
          </DialogFooterComponent>
        </DialogContent>
      </Dialog>

      {/* Quiz Game Modal */}
      <Dialog open={activeGame === 'quiz'} onOpenChange={(open) => !open && closeGame()}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>General Knowledge Quiz</DialogTitle>
            <DialogDescription>Test your knowledge with these questions.</DialogDescription>
          </DialogHeader>
          {currentQuestion < quizQuestions.length ? (
            <div className="my-4">
              <div className="flex justify-between mb-4">
                <span className="font-medium">Question {currentQuestion + 1}/{quizQuestions.length}</span>
                <span className="font-medium">Score: {score}</span>
              </div>
              <h3 className="text-xl font-semibold mb-4">{quizQuestions[currentQuestion].question}</h3>
              <div className="space-y-2">
                {quizQuestions[currentQuestion].options.map((option, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    className={`w-full justify-start h-auto py-3 px-4 text-left ${
                      selectedOption === index 
                        ? index === quizQuestions[currentQuestion].answer 
                          ? 'bg-green-100 border-green-500' 
                          : 'bg-red-100 border-red-500'
                        : ''
                    } ${selectedOption !== null && index === quizQuestions[currentQuestion].answer ? 'bg-green-100 border-green-500' : ''}`}
                    onClick={() => !selectedOption && selectedOption !== 0 && handleQuizAnswer(index)}
                    disabled={selectedOption !== null}
                  >
                    {String.fromCharCode(65 + index)}. {option}
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="my-4 text-center">
              <h3 className="text-2xl font-bold mb-2">Quiz Completed!</h3>
              <p className="text-lg mb-4">Your final score: {score}/{quizQuestions.length}</p>
              <Button onClick={() => {
                setCurrentQuestion(0);
                setScore(0);
                setSelectedOption(null);
              }}>Play Again</Button>
            </div>
          )}
          <DialogFooterComponent>
            <Button variant="outline" onClick={closeGame}>Close</Button>
          </DialogFooterComponent>
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default MentalWellnessPage;