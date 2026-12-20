import type { InterviewFlashcard } from "./types";

export const RAG_INTERVIEW_FLASHCARDS: InterviewFlashcard[] = [
  {
    id: "what-is-rag",
    stage: "Tổng quan",
    question: "RAG là gì? Khác gì so với gọi LLM bình thường?",
    analogy:
      "LLM thường = thí sinh đi thi không được mở sách. RAG = thủ thư tìm đúng 3 trang sách liên quan rồi kẹp chung vào đề trước khi thí sinh trả lời.",
    answer:
      "RAG (Retrieval-Augmented Generation) truy xuất dữ liệu liên quan từ kho tri thức riêng, đưa vào prompt làm ngữ cảnh để LLM trả lời chính xác, cập nhật và có trích dẫn nguồn.",
    resumateLink: "Resumate: dùng trong QuestionSelectorService (Interview Prep) và RAG Lab này.",
  },
  {
    id: "chunking",
    stage: "① Chunking",
    question: "Tại sao không nhét nguyên cả tài liệu vào prompt hoặc embed 1 cục lớn?",
    analogy:
      "Giống như tìm 1 công thức nấu ăn: nếu xé sách thành từng thẻ món ăn sẽ tìm trúng hơn là tìm theo cả quyển dày 500 trang.",
    answer:
      "Embed cả tài liệu dài làm vector bị 'loãng ý' (mất độ chính xác) và nhét hết vào prompt vừa tốn token, vừa chậm, vừa dễ khiến LLM bỏ sót chi tiết ở giữa (lost in the middle).",
    resumateLink: "Thử nút 'Cắt theo mục' vs 'Cắt theo số từ' ở cột trái để thấy mắt thường.",
  },
  {
    id: "overlap",
    stage: "① Chunking",
    question: "Chunk overlap để làm gì?",
    analogy:
      "Khi cắt 1 đoạn băng phim thành nhiều đoạn ngắn, lặp lại vài giây cuối ở đầu đoạn sau để không bị cắt ngang câu nói quan trọng.",
    answer:
      "Overlap giữ ngữ cảnh nối tiếp giữa 2 chunk liền kề, giảm rủi ro một câu/ý quan trọng bị tách đôi nằm ở 2 chunk khác nhau làm giảm điểm retrieval.",
    resumateLink: "Kéo thanh Overlap > 0 ở chế độ 'Cắt theo số từ' — phần chữ lặp được tô màu vàng.",
  },
  {
    id: "embedding",
    stage: "② Embedding",
    question: "Embedding là gì? Vì sao chữ biến thành mảng số lại tìm được ý gần nhau?",
    analogy:
      "Giống như gắn tọa độ bản đồ cho mọi câu văn: 'tối ưu tốc độ API' và 'giảm latency endpoint' sẽ nằm sát nhau dù không trùng chữ nào.",
    answer:
      "Model embedding biến văn bản thành vector nhiều chiều sao cho các câu cùng ngữ nghĩa có khoảng cách gần nhau trong không gian vector (vd: gemini-embedding-2 hoặc gemini-embedding-001 768 chiều).",
    resumateLink: "Backend Resumate dùng EmbeddingService + pgvector cột vector(768).",
  },
  {
    id: "cosine",
    stage: "③ Retrieval",
    question: "Cosine similarity là gì?",
    analogy:
      "Đo góc giữa 2 mũi tên: cùng hướng = 1 (giống hệt ý), vuông góc = 0 (không liên quan).",
    answer:
      "Cosine similarity tính cos của góc giữa 2 vector: (A·B)/(||A||·||B||). Ưu điểm là ít bị ảnh hưởng bởi độ dài văn bản so với khoảng cách Euclid thuần.",
    resumateLink: "Xem hàm cosineSimilarity() trong lib/rag/vector-store.ts hoặc toán tử <=> trong pgvector.",
  },
  {
    id: "hybrid",
    stage: "③ Retrieval",
    question: "Hybrid Search giải quyết điểm yếu gì của Vector Search?",
    analogy:
      "Thủ thư vừa hiểu ý (vector) vừa tra đúng mã sách chính xác (keyword).",
    answer:
      "Vector Search giỏi hiểu ngữ nghĩa nhưng đôi khi trượt từ khóa kỹ thuật hiếm hoặc mã lỗi/tên phiên bản chính xác (vd: 'Next.js 15', 'p95', 'pgvector'). Hybrid cộng điểm cả Vector và Keyword để cân bằng.",
    resumateLink: "Thử bật/tắt 'Hybrid Search' và kéo thanh trọng số α ở tab X-Ray.",
  },
  {
    id: "hallucination",
    stage: "④ Augment & Grounding",
    question: "Làm sao chống AI bịa (hallucination) trong RAG?",
    analogy:
      "Ghi rõ luật ở đầu tờ giấy thi: 'Chỉ được trả lời bằng 3 trang đính kèm, không thấy thì ghi Không tìm thấy.'",
    answer:
      "Kết hợp 3 lớp: (1) ngưỡng minScore để loại chunk kém liên quan, (2) system_instruction ép chỉ trả lời từ context + yêu cầu nói rõ khi thiếu dữ liệu, (3) trích dẫn [1], [2] để người dùng kiểm chứng.",
    resumateLink: "Bấm nút câu bẫy 'iOS Swift & Kubernetes' để kiểm chứng AI từ chối bịa.",
  },
  {
    id: "scaling",
    stage: "Mở rộng Production",
    question: "In-memory Vector Store khác gì pgvector khi đi làm thật?",
    analogy:
      "Ghi chú trong đầu (tắt máy mất) vs tủ hồ sơ có chỉ mục tìm nhanh cho hàng nghìn người dùng.",
    answer:
      "In-memory chạy rất nhanh để học/demo vài trăm chunks nhưng mất dữ liệu khi restart và không scale nhiều instance. Production dùng pgvector (index HNSW/IVFFlat, filter theo userId bằng SQL).",
    resumateLink: "RAG Lab tách sẵn interface VectorStore — sau chỉ cần viết PgVectorStore thay InMemoryVectorStore.",
  },
];
