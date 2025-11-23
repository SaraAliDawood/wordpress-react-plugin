import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { translate } from './translationHelper';

const pdfMap = {
  A: 'http://msh.ae/wp-content/uploads/2025/04/الشخصية-التحليلية-Analytical-Thinker.pdf',
  R: 'http://msh.ae/wp-content/uploads/2025/04/الشخصية-الحازمة-Decisive-Decision-Maker.pdf',
  N: 'http://msh.ae/wp-content/uploads/2025/04/الشخصية-المتفتحة-Creative-Imaginator-.pdf',
  D: 'http://msh.ae/wp-content/uploads/2025/04/الشخصية-المحايدة-Neutral-Expert.pdf',
  O: 'http://msh.ae/wp-content/uploads/2025/04/الشخصية-متعددة-الأوجه-Versatile.pdf',
  NA: 'http://msh.ae/wp-content/uploads/2025/04/مكتشف-الأخطاء-Error-Buster-N-A.pdf',
  AD: 'http://msh.ae/wp-content/uploads/2025/04/المنفّذ-Implementer-A-D.pdf',
  AO: 'http://msh.ae/wp-content/uploads/2025/04/المفكّر-المبدع-Creative-Thinker-A-O.pdf',
  NR: 'http://msh.ae/wp-content/uploads/2025/04/المشجع-المعين-Helpful-Encourager-N-R.pdf',
  RD: 'http://msh.ae/wp-content/uploads/2025/04/المحفّزExhorter-–-R-D.pdf',
  ND: 'http://msh.ae/wp-content/uploads/2025/04/المنجِز-Accomplisher-N-D.pdf',
  AR: 'http://msh.ae/wp-content/uploads/2025/04/المقيّم-Assessor-A-R.pdf',
  NO: 'http://msh.ae/wp-content/uploads/2025/04/الخبير-المبدع-Creative-Expert-N-O.pdf',
  RO: 'http://msh.ae/wp-content/uploads/2025/04/المبدع_الاجتماعي_Creative_Relator_R__O.pdf',
  OD: 'http://msh.ae/wp-content/uploads/2025/04/صانع_القرارات_المبدع_Creative_Decision_Maker_D__O.pdf',
  NAO: 'http://msh.ae/wp-content/uploads/2025/04/مكتشف_الأخطاء_المبدع_Creative_Error_Buster_N__A__O.pdf',
  ARO: 'http://msh.ae/wp-content/uploads/2025/04/المُقيم-المبدع-A-R-O.pdf',
  NAR: 'http://msh.ae/wp-content/uploads/2025/04/المتكيف_الودود_Amiable_Adaptor_N__A__R.pdf',
  NAD: 'http://msh.ae/wp-content/uploads/2025/04/الاستراتيجي_واسع_الحيلة_N__A__D.pdf',
  ARD: 'http://msh.ae/wp-content/uploads/2025/04/الاستراتيجي-النشط-A-R-D.pdf',
  NRD: 'http://msh.ae/wp-content/uploads/2025/04/صانع-القرارات-المقنع-N-R-D.pdf',
  DNO: 'http://msh.ae/wp-content/uploads/2025/04/شخصية_المنجز_المبدع_Creative_Accomplisher_N__D__O.pdf',
  NRO: 'http://msh.ae/wp-content/uploads/2025/04/المُشجّع_المُبدع_Creative_Encourager_N__R__O.pdf',
  RDO: 'http://msh.ae/wp-content/uploads/2025/04/المُحث_المبدع_Creative_Exhorter_R__D__O.pdf',
  AOD: 'http://msh.ae/wp-content/uploads/2025/04/المبتكر-Innovator-A-O-D.pdf',
};

const yourEmail = window.LPI_EMAIL;

const ResultPage = ({ responses, quizStatus, lng }) => {
  const [resultType, setResultType] = useState(null);

  useEffect(() => {
    if (quizStatus?.completed && quizStatus?.pdf_url) {
      // استخراج النوع من رابط الـ PDF
      const matchedType = Object.entries(pdfMap).find(
        ([key, url]) => url === quizStatus.pdf_url
      );
      if (matchedType) {
        setResultType(matchedType[0]);
      }
    }
  }, [quizStatus]);

  const getPdfLink = (type) => {
    if (!type) return null;
    const sortedType = type.split('').sort().join('');
    for (const key in pdfMap) {
      const sortedKey = key.split('').sort().join('');
      if (sortedKey === sortedType) {
        return pdfMap[key];
      }
    }
    return null;
  };

  const submitResultToAPI = async (resultType) => {
    const pdfUrl = getPdfLink(resultType);
    if (!pdfUrl) {
      console.error("PDF URL غير موجود لهذا النوع");
      return;
    }

    try {
      const response = await fetch('https://msh.ae/wp-json/lpi/v1/submit-result/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: yourEmail,
          pdf_url: pdfUrl,
        }),
      });

      const data = await response.json();
      if (data.success) {
        console.log('تم إرسال النتيجة بنجاح');
        setResultType(resultType);
      } else {
        console.error('فشل الإرسال:', data.message);
      }
    } catch (error) {
      console.error('خطأ أثناء الإرسال:', error);
    }
  };

  const calculateResults = () => {
    const columnTotals = [0, 0, 0, 0, 0];
    responses.forEach((row) => {
      row.forEach((value, colIndex) => {
        columnTotals[colIndex] += parseInt(value);
      });
    });

 const traits = ['O', 'N', 'A', 'R', 'D'];


    const resultTraits = columnTotals
      .map((total, index) => (total > 15 ? traits[index] : null))
      .filter(Boolean);

    const finalType = resultTraits.join('');
    submitResultToAPI(finalType);
  };

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      {!(quizStatus?.completed && quizStatus?.pdf_url) && (
        <motion.button
          onClick={calculateResults}
          style={{
            padding: "14px 30px",
            backgroundColor: "#0062D3",
            color: "white",
            border: "none",
            borderRadius: "12px",
            cursor: "pointer",
            fontSize: "18px",
            fontWeight: "700",
            marginBottom: "20px",
          }}
          whileHover={{ scale: 1.05, backgroundColor: "#004a9f" }}
          whileTap={{ scale: 0.95 }}
        >
         {translate('final_result_button', lng)}
        </motion.button>
      )}

      {resultType && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{
            backgroundColor: "#f8fafc",
            padding: "25px",
            borderRadius: "12px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
            marginTop: "20px",
          }}
        >
          {getPdfLink(resultType) ? (
            <>
              <h2 style={{ color: "#0062D3", marginBottom: "15px" }}>
                              {translate('result_heading', lng).replace('{{type}}', resultType)}
              </h2>
              <p style={{ marginBottom: "20px", fontSize: "16px" }}>
                 {translate('result_description', lng)}
              </p>
              <motion.a
                href={getPdfLink(resultType)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-block",
                  padding: "12px 30px",
                  backgroundColor: "#FFC107",
                  color: "#333",
                  borderRadius: "8px",
                  textDecoration: "none",
                  fontWeight: "700",
                  fontSize: "16px",
                }}
                whileHover={{ scale: 1.05, backgroundColor: "#ffb300" }}
                whileTap={{ scale: 0.95 }}
              >
                  {translate('download_pdf', lng)}
              </motion.a>
            </>
          ) : (
            <>
              <h2 style={{ color: "#F44336", marginBottom: "15px" }}>
            {translate('result_not_available_heading', lng).replace('{{type}}', resultType)}
              </h2>
              <p style={{ marginBottom: "20px", fontSize: "16px" }}>
                 {translate('result_not_available_description', lng)}
              </p>
            </>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default ResultPage;
