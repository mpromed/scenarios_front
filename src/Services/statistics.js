import api from '@/api';

export const sendStatistics = async (questionId, testId, data) => {
  try {
    await api.createAnswer({
      "question_id": questionId,
      "test_id": Number(testId),
      "body": data
    });
    console.log("sended step: " + data.stepNumber)
  } catch (error) {
    console.error("Ошибка при отправке статистики:", error);
  }
};