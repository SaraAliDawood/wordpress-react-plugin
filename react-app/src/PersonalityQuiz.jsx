import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ResultPage from './ResultPage';
import Cookies from 'js-cookie';
import { data } from 'react-router-dom';

const questions = [
  ['خيالي', 'هادي', 'حذر', 'ودود', 'سريع'],
  ['فضولي', 'لطيف', 'حذر', 'مرِح', 'قادر على اتخاذ القرار'],
  ['مبتكر', 'مستمع جيد', 'دقيق', 'متفائل', 'باحث عن النتيجة'],
  ['مبدع', 'مرِيح', 'حذر', 'يحب الآخرين', 'واثق من نفسه'],
  ['حلال المشاكل', 'صبور', 'جدي', 'دافيء', 'يحب التحدي'],
];

const colors = {
  primary: '#0062D3',
  secondary: '#F8FAFC',
  accent: '#FFC107',
  success: '#4CAF50',
  error: '#F44336',
  text: '#333',
  lightText: '#666',
  buttonHover: '#004a9f',
  accentHover: '#ffb300',
  successHover: '#3d8b40',
};

const inputVariants = {
  initial: { scale: 0.95, opacity: 0 },
  animate: { 
    scale: 1, 
    opacity: 1,
    transition: { type: 'spring', stiffness: 300, damping: 20 }
  },
  hover: { scale: 1.05 },
  focus: { 
    scale: 1.05,
    boxShadow: '0 0 0 2px rgba(0, 98, 211, 0.3)'
  }
};

const buttonVariants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.05,
    transition: { type: 'spring', stiffness: 400, damping: 10 }
  },
  tap: { scale: 0.95 }
};

const PersonalityQuiz = () => {
  const currentLang = window.reactAppLang || 'en';

  const [answers, setAnswers] = useState(Array(5).fill([0, 0, 0, 0, 0]));
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [totals, setTotals] = useState(null);
  const [error, setError] = useState('');
  const [isPageLoaded, setIsPageLoaded] = useState(false);
  const [quizStatus, setQuizStatus] = useState({
    completed: false,
     pdf_url: '',
  });
  
  useEffect(() => {
    const email = Cookies.get('lpi_form_email') || Cookies.get('user_email') ;
    
    const savedAnswers = Cookies.get('personalityQuizAnswers');
    const savedQuestion = Cookies.get('currentQuestion');
    const isQuizCompleted = Cookies.get('quizCompleted') === 'true';




    const checkQuizStatus = async () => {
      try {
        const response = await fetch(
          `https://msh.ae/wp-json/lpi/v1/check-quiz?email=${encodeURIComponent(email)}`
        );
        const data = await response.json();
        
        setQuizStatus({

          completed: data.completed,
          pdf_url: data.pdf_url
        });
        console.log(data,'check-quiz-data');
     
        
        
        if (isQuizCompleted|| data.completed ) {
         
          calculateTotals(); 
          
        }

        // إذا كان الاختبار غير مكتمل، نحمّل الإجابات المحفوظة
        if (!data.completed) {
          
          
          const savedAnswers = Cookies.get('personalityQuizAnswers');
          const savedQuestion = Cookies.get('currentQuestion');
          
          if (savedAnswers) {
            setAnswers(JSON.parse(savedAnswers));
          }
          if (savedQuestion) {
            setCurrentQuestion(parseInt(savedQuestion));
          }
        }
      } catch (error) {
        console.error('Failed to check quiz status:', error);
      } finally {
       
        setTimeout(() => setIsPageLoaded(true), 100);
      }
    };

    checkQuizStatus();




    
    if (savedAnswers) {
      try {
        setAnswers(JSON.parse(savedAnswers));
      } catch (e) {
        console.error("Failed to parse saved answers", e);
        Cookies.remove('personalityQuizAnswers'); // إزالة كوكيز تالفة
      }
    }
    if (savedQuestion) {
      setCurrentQuestion(parseInt(savedQuestion));
    }
    setTimeout(() => setIsPageLoaded(true), 100);
  }, []);

 

  const calculateTotals = () => {
    const columnTotals = [0, 0, 0, 0, 0];
    answers.forEach(row => {
      row.forEach((val, i) => {
        columnTotals[i] += val;
      });
    });
    setTotals(columnTotals);


    Cookies.set('quizCompleted', 'true', {
      expires: 36500,
      secure: true,
      sameSite: 'strict',
      path: '/'
    });
    setError('');
  };


  const handleInputChange = (qIndex, colIndex, value) => {
    // السماح بحذف القيمة (إدخال حقل فارغ)
    if (value === '') {
      const newAnswers = answers.map((row, i) => 
        i === qIndex ? [...row.slice(0, colIndex), 0, ...row.slice(colIndex + 1)] : row
      );
      setAnswers(newAnswers);
      setError('');
      return;
    }
  
    const val = parseInt(value);
    if (isNaN(val) || val < 1 || val > 5) return;
  
    const newAnswers = answers.map((row, i) => i === qIndex ? [...row] : row);
  
    // السماح بإعادة استخدام الرقم إذا كان في نفس الحقل (لتعديل القيمة)
    if (newAnswers[qIndex].includes(val) && newAnswers[qIndex][colIndex] !== val) {
        setError(`لا يمكن تكرار الرقم ${val} في نفس السؤال. الرقم ${val} مستخدم بالفعل في إجابة أخرى`);
      return;
    }

    newAnswers[qIndex][colIndex] = val;
    Cookies.set('personalityQuizAnswers', JSON.stringify(newAnswers), { 
      expires: 36500,       // 100 سنة (شبه دائمة)
      secure: true,         // إرسال فقط عبر HTTPS
      sameSite: 'strict',   // الحماية من هجمات CSRF
      path: '/',            // متاحة لكل صفحات الموقع
      
    });

    setAnswers(newAnswers);
    setError('');
  };



  const handleNext = () => {
    const currentRow = answers[currentQuestion];
    
    // التحقق من الحقول الفارغة
    const emptyFields = currentRow.filter(val => val < 1 || val > 5);
    if (emptyFields.length > 0) {
      setError(`يوجد ${emptyFields.length} حقل غير مكتمل.  يجب تعبئة جميع الحقول من 1 إلى  ل5`);
      return;
    }
    
    // التحقق من التكرار
    const uniqueValues = [...new Set(currentRow)];
    if (uniqueValues.length !== currentRow.length) {
      const duplicates = [...new Set(
        currentRow.filter((item, index) => currentRow.indexOf(item) !== index)
      )];
      setError(`الأرقام ${duplicates.join('، ')} مكررة. يجب أن تكون جميع الأرقام مختلفة`);
      return;
    }
    
    // إذا كل شيء صحيح
    setCurrentQuestion(currentQuestion + 1);
    const newQuestion = currentQuestion + 1;
    setCurrentQuestion(newQuestion);
    Cookies.set('currentQuestion', newQuestion.toString(), {
      expires: 36500,
      secure: true,
      sameSite: 'strict',
      path: '/'
    });
    setError('');
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      const newQuestion = currentQuestion - 1;
      setCurrentQuestion(newQuestion);
      Cookies.set('currentQuestion', newQuestion.toString(), {
        expires: 36500,
        secure: true,
        sameSite: 'strict',
        path: '/'
      });
      setError('');
    }
  };

 

  const handleKeyDown = (e, qIndex, colIndex) => {
    if (e.key === 'Enter') {
      const nextInput = colIndex + 1;
      if (nextInput < 5) {
        const nextElement = document.getElementById(`input-${qIndex}-${nextInput}`);
        nextElement?.focus();
      }
    }
  };

 
  

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isPageLoaded ? 1 : 0 }}
      transition={{ duration: 0.5 }}
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #004e92, #000428)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
        fontFamily: '"Cairo", sans-serif',
        direction: 'rtl',
      }}
    >
      <motion.div 
        style={{
          width: '100%',
          maxWidth: '900px',
          backgroundColor: colors.secondary,
          borderRadius: '16px',
          padding: '30px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
        }}
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <motion.h1 
          style={{ 
            color: colors.primary, 
            fontSize: '28px', 
            marginBottom: '30px', 
            textAlign: 'center',
            fontWeight: '700'
          }}
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          اختبار اكتشف شخصيتك
        </motion.h1>
        {/* أضف هذا الجزء تحت عنوان الاختبار مباشرة */}
       {!totals && (
  <>
    <motion.div 
      style={{
        width: '100%',
        height: '8px',
        backgroundColor: '#e0e0e0',
        borderRadius: '10px',
        margin: '20px 0 30px',
        overflow: 'hidden'
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
    >
      <motion.div
        style={{
          height: '100%',
          backgroundColor: colors.primary,
          borderRadius: '10px',
          boxShadow: `0 0 10px ${colors.primary}`
        }}
        initial={{ width: 0 }}
        animate={{ 
          width: `${((currentQuestion + 1) / questions.length) * 100}%`,
          transition: { duration: 0.6, ease: 'easeOut' }
        }}
      />
    </motion.div>

    <motion.p
      style={{
        textAlign: 'left',
        color: colors.primary,
        fontWeight: '600',
        margin: '-25px 0 15px',
        fontSize: '14px'
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.6 }}
    >
      {Math.round(((currentQuestion + 1) / questions.length) * 100)}% مكتمل
    </motion.p>
  </>
)}


        <AnimatePresence mode="wait">
          {!totals && (
            <motion.div
              key={currentQuestion}
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              transition={{ duration: 0.5, type: 'spring' }}
            >
              <motion.h3 
                style={{ 
                  marginBottom: '20px',
                  color: colors.text,
                  fontSize: '22px',
                  fontWeight: '800'
                }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                السؤال {currentQuestion + 1}
                <motion.span 
                  style={{
                    display: 'block',
                    height: '4px',
                    width: '60px',
                    background: colors.accent,
                    
                    borderRadius: '3px'
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.5 }}
                />
              </motion.h3>
              
              <div style={{ 
                display: 'flex', 
                gap: '20px', 
                marginBottom: '30px',
                flexWrap: 'wrap',
                justifyContent: 'center'
              }}>
                {questions[currentQuestion].map((trait, colIndex) => (
                  <motion.div 
                    key={colIndex} 
                    style={{ 
                      textAlign: 'center',
                      minWidth: '140px'
                    }}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0,
                      transition: { delay: 0.3 + colIndex * 0.1 }
                    }}
                  >
                    <motion.label 
                    
                      style={{ 
                        display: 'block', 
                        marginBottom: '12px',
                        color: colors.text,
                        fontSize: '24px',
                        fontWeight: '800'
                      }}
                      whileHover={{ color: colors.primary }}
                      
                    >
                      {trait}
                    </motion.label>
                    <motion.input
  id={`input-${currentQuestion}-${colIndex}`}
  type="number"
  min="1"
  max="5"
  value={answers[currentQuestion][colIndex] || ''}
  onChange={(e) => handleInputChange(currentQuestion, colIndex, e.target.value)}
  onKeyDown={(e) => {
    // السماح بحذف القيمة باستخدام Delete أو Backspace
    if (e.key === 'Delete' || e.key === 'Backspace') {
      handleInputChange(currentQuestion, colIndex, '');
    }
    handleKeyDown(e, currentQuestion, colIndex);
  }}
  style={{
    width: '80px',
    padding: '14px',
    textAlign: 'center',
    border: `2px solid ${answers[currentQuestion][colIndex] ? colors.primary : '#ccc'}`,
    borderRadius: '12px',
    fontSize: '18px',
    fontWeight: 'bold',
    color: answers[currentQuestion][colIndex] ? colors.primary : colors.lightText,
    outline: 'none',
    backgroundColor: answers[currentQuestion][colIndex] ? 'white' : '#f5f5f5'
  }}
  variants={inputVariants}
  initial="initial"
  animate="animate"
  whileHover="hover"
  whileFocus="focus"
/>
                  </motion.div>
                ))}
              </div>

              {error && (
  <motion.p 
    style={{ 
      color: colors.error, 
      marginBottom: '20px',
      textAlign: 'center',
      padding: '12px',
      background: 'rgba(244, 67, 54, 0.1)',
      borderRadius: '10px',
      fontSize: '16px',
      fontWeight: '600'
    }}
    initial={{ opacity: 0, y: -10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
  >
    {error}
    <br />
    <span style={{ fontSize: '14px', color: colors.lightText }}>
      يمكنك تعديل إجابتك الحالية أو اختيار رقم آخر
    </span>
  </motion.p>
)}
             

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                gap: '20px',
                marginTop: '30px'
              }}>
                {currentQuestion > 0 && (
                  <motion.button
                    onClick={handlePrevious}
                    style={{
                      padding: '14px 30px',
                      backgroundColor: '#ffc107',
                      color: colors.primary,
                      border: '2px solid #0062D3',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      fontSize: '18px',
                      fontWeight: '700',
                      transition: 'all 0.3s ease'
                    }}
                    whileHover={{
                      scale: 1.05,
                      backgroundColor: '#0062D3',
                      color: "#fff",
                      border: '2px solid #ffc107'
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    السابق
                  </motion.button>
                )}
                {currentQuestion < questions.length - 1 ? (
                  <motion.button
                    onClick={handleNext}
                    style={{
                      padding: '14px 35px',
                      backgroundColor: colors.primary,
                      color: 'white',
                      border: '2px solid #ffc107',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      marginRight: 'auto',
                      fontSize: '18px',
                      fontWeight: '700',
                      transition: 'all 0.3s ease'
                    }}
                    whileHover={{
                      scale: 1.05,
                      backgroundColor: "#ffc107",
                      border: '2px solid ',
                      color: colors.primary
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    التالي
                  </motion.button>
                ) : (
                  <motion.button
                    onClick={calculateTotals}
                    style={{
                      padding: '14px 35px',
                      backgroundColor: colors.accent,
                      color: colors.text,
                      border: 'none',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      marginRight: 'auto',
                      fontSize: '18px',
                      fontWeight: '700',
                      transition: 'all 0.3s ease'
                    }}
                    whileHover={{
                      scale: 1.05,
                      backgroundColor: colors.accentHover
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    عرض النتيجة
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {totals && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ 
              type: 'spring',
              stiffness: 100,
              damping: 10
            }}
            style={{
              backgroundColor: 'white',
              padding: '30px',
              borderRadius: '16px',
              textAlign: 'center',
              marginTop: '20px',
              border: `2px solid ${colors.primary}`,
              boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
            }}
          >
         {console.log(quizStatus,'quizStatus581')}
            {/* كان هنا  */}
            <ResultPage responses={answers}  quizStatus={quizStatus} lng={currentLang}/>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default PersonalityQuiz;