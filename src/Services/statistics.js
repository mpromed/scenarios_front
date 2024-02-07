import api from '@/api';

export const sendUserStatistics = async (questionId, testId, data) => {
  try {
    console.log("sendUserStatistics")
    await api.sendUserAnswer({
      "question_id": questionId,
      "test_id": Number(testId),
      "body": data
    });
  } catch (error) {
    console.error("Ошибка при отправке статистики пользователя:", error);
  }
};

export const sendStatistics = async (questionId, testId, data) => {
  try {
    console.log("sendStatistics")
    await api.sendAnswer({
      "question_id": questionId,
      "test_id": Number(testId),
      "body": data
    });
  } catch (error) {
    console.error("Ошибка при отправке статистики:", error);
  }
};