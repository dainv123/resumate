import type { RagDocument } from "./types";

export const SAMPLE_RAG_DOCUMENTS: RagDocument[] = [
  {
    id: "cv-backend-main",
    sourceType: "cv",
    title: "CV: Senior Fullstack Engineer",
    content: [
      "Tóm tắt: Kỹ sư Fullstack hơn 4 năm kinh nghiệm xây dựng ứng dụng SaaS bằng TypeScript, Next.js 15, NestJS và PostgreSQL. Tập trung vào hiệu năng API, kiến trúc sạch và tích hợp AI thực dụng.",
      "Kinh nghiệm tại Resumate Labs (2023 - Hiện tại): Thiết kế hệ thống quản lý CV đa phiên bản, API NestJS phục vụ hơn 12.000 người dùng/tháng. Áp dụng Redis cache cho portfolio HTML giúp giảm độ trễ p95 từ 420ms xuống 85ms và giảm 60% tải lên PostgreSQL.",
      "Tích hợp AI & Vector Search: Xây dựng pipeline embedding dùng gemini-embedding-001 (768 chiều) và pgvector trên PostgreSQL cho module Interview Prep, tự động chọn câu hỏi sát JD nhất thay vì quét toàn bộ bảng.",
      "Kỹ năng chính: TypeScript, Node.js, NestJS, Next.js, React 19, PostgreSQL, pgvector, Redis, Docker, Tailwind CSS, REST API, Socket.io.",
    ].join("\n\n"),
  },
  {
    id: "project-job-tailor",
    sourceType: "project",
    title: "Project: Job Tailor Workspace",
    content: [
      "Bài toán: Ứng viên mất 45 phút để sửa thủ công CV cho từng Job Description và thường bỏ sót từ khóa quan trọng hoặc bị AI bịa kinh nghiệm không có thật.",
      "Giải pháp: Xây dựng workspace so sánh trực tiếp CV với JD, phân tích gap kỹ năng, tạo bản gợi ý chỉnh sửa và viết cover letter dựa trên đúng lịch sử dự án của ứng viên.",
      "Kết quả: Thời gian hoàn thiện 1 bản CV tailored giảm xuống dưới 5 phút. Điểm tương thích từ khóa tăng trung bình 28% trên 150 lượt thử nghiệm nội bộ.",
    ].join("\n\n"),
  },
  {
    id: "project-interview-prep",
    sourceType: "project",
    title: "Project: Smart Interview Prep & RAG",
    content: [
      "Kiến trúc: Kết hợp câu hỏi từ Question Bank với thuật toán spaced repetition và chấm điểm tác động (impact scoring) theo độ ưu tiên P1/P2/P3.",
      "Retrieval: Dùng hybrid approach — tìm ứng viên gần nhất bằng pgvector cosine similarity rồi cộng điểm boost cho tag kỹ năng khớp trực tiếp với JD và kỹ năng còn thiếu (gap).",
      "Rate Limit: Dùng Redis fixed-window counter giới hạn 30 lượt gọi AI mỗi giờ cho từng tài khoản, có cơ chế fail-open nếu Redis tạm mất kết nối để không làm sập luồng học.",
    ].join("\n\n"),
  },
  {
    id: "jd-fintech-senior",
    sourceType: "jd",
    title: "JD: Senior Backend Engineer (FinTech)",
    content: [
      "Yêu cầu bắt buộc: Tối thiểu 3 năm với Node.js/TypeScript (NestJS là lợi thế lớn), thành thạo PostgreSQL và tối ưu query, có kinh nghiệm dùng Redis để caching và rate limiting.",
      "Điểm cộng: Đã triển khai AI/RAG thực tế (vector database như pgvector, embedding, chống hallucination), quen thuộc Docker và viết unit test với Jest.",
      "Trách nhiệm: Thiết kế API có khả năng mở rộng, bảo mật JWT/OAuth, giảm latency ở các endpoint trọng yếu và phối hợp chặt với team Frontend Next.js.",
    ].join("\n\n"),
  },
  {
    id: "interview-star-redis",
    sourceType: "interview",
    title: "STAR Story: Giảm latency bằng Redis Cache",
    content: [
      "Situation: Endpoint xuất HTML Portfolio bị chậm (p95 đạt 420ms) khi lượng truy cập tăng đột biến vì server phải render template và join nhiều bảng PostgreSQL liên tục.",
      "Task: Cần hạ độ trễ xuống dưới 120ms mà không tăng chi phí nâng cấp cấu hình database.",
      "Action: Mình thêm Redis cache-aside với TTL 300 giây theo khóa portfolioId + updatedAt, đồng thời chủ động invalidate cache mỗi khi user bấm lưu thay đổi. Khi Redis lỗi, hệ thống tự fallback đọc DB (fail-open).",
      "Result: p95 latency giảm từ 420ms xuống 85ms (giảm ~80%), CPU của PostgreSQL giảm 60% và tỷ lệ cache hit đạt 92%.",
    ].join("\n\n"),
  },
];

export const QUICK_TEST_QUESTIONS: Array<{
  label: string;
  question: string;
  isTrap?: boolean;
}> = [
  {
    label: "Kinh nghiệm Redis",
    question: "Mình đã làm gì với Redis và kết quả ra sao?",
  },
  {
    label: "Khớp JD FinTech",
    question: "Những kinh nghiệm nào của mình khớp với JD Senior Backend FinTech?",
  },
  {
    label: "Hybrid Search",
    question: "Hệ thống Interview Prep dùng RAG và hybrid approach như thế nào?",
  },
  {
    label: "Câu bẫy (chống bịa)",
    question: "Mình có kinh nghiệm lập trình iOS Swift và triển khai Kubernetes không?",
    isTrap: true,
  },
];

export const SOURCE_TYPE_META: Record<
  RagDocument["sourceType"],
  { label: string; shortLabel: string; badgeVariant: "info" | "success" | "warning" | "secondary" | "outline" }
> = {
  cv: { label: "CV", shortLabel: "CV", badgeVariant: "info" },
  project: { label: "Dự án", shortLabel: "Project", badgeVariant: "success" },
  jd: { label: "Job Description", shortLabel: "JD", badgeVariant: "warning" },
  interview: { label: "Luyện PV", shortLabel: "STAR / PV", badgeVariant: "secondary" },
  custom: { label: "Tự thêm", shortLabel: "Custom", badgeVariant: "outline" },
};
