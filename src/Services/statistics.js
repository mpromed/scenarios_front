import api from '@/api';

export const sendStatistics = async (questionId, testId, data) => {
  try {
    await api.sendUserAnswer({
      "question_id": questionId,
      "test_id": Number(testId),
      "body": data
    });
  } catch (error) {
    console.error("Ошибка при отправке статистики:", error);
  }
};