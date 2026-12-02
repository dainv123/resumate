import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CvService } from './cv.service';
import { Cv } from './entities/cv.entity';
import { JobDescription } from './entities/job-description.entity';
import { CvMatchingAnalysis } from './entities/cv-matching-analysis.entity';
import { CvCoverLetter } from './entities/cv-cover-letter.entity';
import { InterviewPrepPlan } from '../interview-prep/entities/interview-prep-plan.entity';
import { InterviewQuestionAssignment } from '../interview-prep/entities/interview-question-assignment.entity';
import { AiService } from '../ai/ai.service';
import { JobDescriptionService } from './job-description.service';
import { UsersService } from '../users/users.service';
import { DocumentParserService } from '../ai/providers/document-parser.service';
import { FileUploadService } from '../../shared/services/file-upload.service';
import { ExportService } from '../../shared/services/export.service';
import { DynamicTemplateService } from '../../shared/services/dynamic-template.service';
import { TemplatesService } from '../templates/templates.service';

describe('CvService - New Features', () => {
  let service: CvService;
  let aiService: AiService;
  let cvRepository: Repository<Cv>;
  let analysisFindOne: jest.Mock;
  let analysisSave: jest.Mock;
  let coverLetterFindOne: jest.Mock;
  let coverLetterSave: jest.Mock;

  const mockCv = {
    id: 'test-cv-id',
    userId: 'test-user-id',
    originalFileName: 'test-cv.pdf',
    fileUrl: 'https://s3.test.com/test-cv.pdf',
    parsedData: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '123-456-7890',
      summary: 'Experienced developer',
      skills: {
        technical: ['React', 'TypeScript', 'Node.js'],
        soft: ['Leadership', 'Communication'],
        languages: ['English', 'Spanish'],
        tools: ['Git', 'Docker'],
      },
      experience: [
        {
          title: 'Senior Developer',
          company: 'Tech Corp',
          duration: '2020-Present',
          responsibilities: ['Led team', 'Built features'],
        },
      ],
      education: [],
    },
    version: 1,
    isTailored: false,
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  };

  const mockCompatibilityAnalysis = {
    score: 8,
    matchedSkills: ['React', 'TypeScript', 'Node.js'],
    missingSkills: ['AWS', 'Docker', 'Kubernetes'],
    matchedExperience: ['Senior Developer experience', 'Team leadership'],
    missingRequirements: ['Bachelor degree', '5+ years experience'],
    suggestions: [
      'Add AWS certification',
      'Highlight team size',
      'Include metrics',
    ],
    strengths: [
      'Strong React skills',
      'Leadership experience',
      'Modern tech stack',
    ],
  };

  const mockCoverLetter = `Dear Hiring Manager,

I am writing to express my strong interest in the Senior Developer position at your company.

With my extensive experience in React, TypeScript, and Node.js, I believe I would be an excellent fit for this role.

Thank you for your consideration.

Sincerely,
John Doe`;

  beforeEach(async () => {
    analysisFindOne = jest.fn().mockResolvedValue(null);
    analysisSave = jest.fn().mockImplementation((row) => Promise.resolve(row));
    coverLetterFindOne = jest.fn().mockResolvedValue(null);
    coverLetterSave = jest
      .fn()
      .mockImplementation((row) => Promise.resolve(row));

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CvService,
        {
          provide: getRepositoryToken(Cv),
          useValue: {
            findOne: jest.fn().mockResolvedValue(mockCv),
            save: jest.fn().mockImplementation((cv) => Promise.resolve(cv)),
            create: jest.fn().mockImplementation((dto) => dto),
          },
        },
        {
          provide: getRepositoryToken(JobDescription),
          useValue: {
            findOne: jest.fn().mockResolvedValue({
              id: 'jd-1',
              title: 'Senior Developer',
              description: 'Job description text',
              requirements: { skills: ['React'] },
            }),
          },
        },
        {
          provide: getRepositoryToken(CvMatchingAnalysis),
          useValue: {
            findOne: analysisFindOne,
            create: jest.fn().mockImplementation((dto) => dto),
            save: analysisSave,
          },
        },
        {
          provide: getRepositoryToken(CvCoverLetter),
          useValue: {
            findOne: coverLetterFindOne,
            create: jest.fn().mockImplementation((dto) => dto),
            save: coverLetterSave,
          },
        },
        {
          provide: getRepositoryToken(InterviewPrepPlan),
          useValue: {},
        },
        {
          provide: getRepositoryToken(InterviewQuestionAssignment),
          useValue: {},
        },
        {
          provide: AiService,
          useValue: {
            analyzeCompatibility: jest
              .fn()
              .mockResolvedValue(mockCompatibilityAnalysis),
            generateCoverLetter: jest
              .fn()
              .mockResolvedValue({ coverLetter: mockCoverLetter }),
          },
        },
        {
          provide: JobDescriptionService,
          useValue: {},
        },
        {
          provide: UsersService,
          useValue: {},
        },
        {
          provide: DocumentParserService,
          useValue: {},
        },
        {
          provide: FileUploadService,
          useValue: {},
        },
        {
          provide: ExportService,
          useValue: {},
        },
        {
          provide: DynamicTemplateService,
          useValue: {},
        },
        {
          provide: TemplatesService,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<CvService>(CvService);
    aiService = module.get<AiService>(AiService);
    cvRepository = module.get<Repository<Cv>>(getRepositoryToken(Cv));
  });

  describe('analyzeCompatibility', () => {
    it('should return compatibility analysis', async () => {
      const result = await service.analyzeCompatibility(
        'test-cv-id',
        'test-user-id',
        'Job description text',
      );

      expect(result).toMatchObject({
        ...mockCompatibilityAnalysis,
        reused: false,
      });
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(10);
      expect(Array.isArray(result.matchedSkills)).toBe(true);
      expect(Array.isArray(result.missingSkills)).toBe(true);
      expect(Array.isArray(result.suggestions)).toBe(true);
      expect(aiService.analyzeCompatibility).toHaveBeenCalledWith(
        mockCv.parsedData,
        'Job description text',
        'en',
      );
      expect(analysisSave).toHaveBeenCalledWith(
        expect.objectContaining({
          matchedExperience: mockCompatibilityAnalysis.matchedExperience,
          missingRequirements: mockCompatibilityAnalysis.missingRequirements,
        }),
      );
    });

    it('should include all required fields in analysis', async () => {
      const result = await service.analyzeCompatibility(
        'test-cv-id',
        'test-user-id',
        'Job description',
      );

      expect(result).toHaveProperty('score');
      expect(result).toHaveProperty('matchedSkills');
      expect(result).toHaveProperty('missingSkills');
      expect(result).toHaveProperty('matchedExperience');
      expect(result).toHaveProperty('missingRequirements');
      expect(result).toHaveProperty('suggestions');
      expect(result).toHaveProperty('strengths');
    });

    it('propagates AI analysis failures', async () => {
      jest
        .spyOn(aiService, 'analyzeCompatibility')
        .mockRejectedValueOnce(new Error('AI service error'));

      await expect(
        service.analyzeCompatibility(
          'test-cv-id',
          'test-user-id',
          'Job description',
        ),
      ).rejects.toThrow('AI service error');
    });

    it('returns stored experience and requirements when the resume is unchanged', async () => {
      analysisFindOne.mockResolvedValue({
        score: 6,
        matchedSkills: ['React'],
        missingSkills: ['AWS'],
        matchedExperience: ['Team leadership'],
        missingRequirements: ['5+ years experience'],
        suggestions: ['Add metrics'],
        strengths: ['React'],
        updatedAt: new Date('2026-02-01T00:00:00.000Z'),
      });

      const result = await service.analyzeCompatibility(
        'test-cv-id',
        'test-user-id',
        'Job description text',
      );

      expect(aiService.analyzeCompatibility).not.toHaveBeenCalled();
      expect(result).toMatchObject({
        matchedExperience: ['Team leadership'],
        missingRequirements: ['5+ years experience'],
        reused: true,
      });
    });

    it('regenerates a stored analysis after the resume is edited', async () => {
      analysisFindOne.mockResolvedValue({
        score: 4,
        matchedSkills: ['React'],
        missingSkills: ['AWS'],
        matchedExperience: ['Old role'],
        missingRequirements: ['Degree'],
        suggestions: ['Old suggestion'],
        strengths: ['React'],
        updatedAt: new Date('2025-12-01T00:00:00.000Z'),
      });

      const result = await service.analyzeCompatibility(
        'test-cv-id',
        'test-user-id',
        'Job description text',
      );

      expect(aiService.analyzeCompatibility).toHaveBeenCalled();
      expect(result.reused).toBe(false);
      expect(result.matchedExperience).toEqual(
        mockCompatibilityAnalysis.matchedExperience,
      );
      expect(analysisSave).toHaveBeenCalledWith(
        expect.objectContaining({
          matchedExperience: mockCompatibilityAnalysis.matchedExperience,
          missingRequirements: mockCompatibilityAnalysis.missingRequirements,
        }),
      );
    });

    it('regenerates analyses that never stored experience detail', async () => {
      analysisFindOne.mockResolvedValue({
        score: 6,
        matchedSkills: ['React'],
        missingSkills: ['AWS'],
        matchedExperience: null,
        missingRequirements: null,
        suggestions: ['Add metrics'],
        strengths: ['React'],
        updatedAt: new Date('2026-02-01T00:00:00.000Z'),
      });

      const result = await service.analyzeCompatibility(
        'test-cv-id',
        'test-user-id',
        'Job description text',
      );

      expect(aiService.analyzeCompatibility).toHaveBeenCalled();
      expect(result.reused).toBe(false);
      expect(result.matchedExperience).toEqual(
        mockCompatibilityAnalysis.matchedExperience,
      );
    });
  });

  describe('generateCoverLetter', () => {
    it('should generate cover letter', async () => {
      const result = await service.generateCoverLetter(
        'test-cv-id',
        'test-user-id',
        'Job description text',
      );

      expect(result).toHaveProperty('coverLetter');
      expect(result.coverLetter).toBe(mockCoverLetter);
      expect(result.coverLetter.length).toBeGreaterThan(0);
      expect(aiService.generateCoverLetter).toHaveBeenCalledWith(
        mockCv.parsedData,
        'Job description text',
        'en',
      );
    });

    it('should include candidate name in cover letter', async () => {
      const result = await service.generateCoverLetter(
        'test-cv-id',
        'test-user-id',
        'Job description',
      );

      expect(result.coverLetter).toContain('John Doe');
    });

    it('propagates AI cover letter failures', async () => {
      jest
        .spyOn(aiService, 'generateCoverLetter')
        .mockRejectedValueOnce(new Error('AI service error'));

      await expect(
        service.generateCoverLetter(
          'test-cv-id',
          'test-user-id',
          'Job description',
        ),
      ).rejects.toThrow('AI service error');
    });

    it('rewrites a stored cover letter after the resume is edited', async () => {
      coverLetterFindOne.mockResolvedValue({
        content: 'Old letter that does not mention the new role.',
        updatedAt: new Date('2025-12-01T00:00:00.000Z'),
      });

      const result = await service.generateCoverLetter(
        'test-cv-id',
        'test-user-id',
        'Job description text',
      );

      expect(aiService.generateCoverLetter).toHaveBeenCalled();
      expect(result.reused).toBe(false);
      expect(result.coverLetter).toBe(mockCoverLetter);
      expect(coverLetterSave).toHaveBeenCalledWith(
        expect.objectContaining({ content: mockCoverLetter }),
      );
    });
  });

  describe('Integration', () => {
    it('should work end-to-end for compatibility analysis', async () => {
      const jobDesc = `
        We are looking for a Senior React Developer with:
        - 5+ years of React experience
        - TypeScript expertise
        - AWS knowledge
        - Team leadership skills
      `;

      const result = await service.analyzeCompatibility(
        'test-cv-id',
        'test-user-id',
        jobDesc,
      );

      expect(result.score).toBeDefined();
      expect(
        result.matchedSkills.length + result.missingSkills.length,
      ).toBeGreaterThan(0);
    });

    it('should work end-to-end for cover letter generation', async () => {
      const jobDesc = `
        Senior React Developer
        We need someone with React and TypeScript experience.
      `;

      const result = await service.generateCoverLetter(
        'test-cv-id',
        'test-user-id',
        jobDesc,
      );

      expect(result.coverLetter).toBeTruthy();
      expect(result.coverLetter).toContain('Dear');
      expect(result.coverLetter).toContain('Sincerely');
    });
  });
});
