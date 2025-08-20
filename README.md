# Payroll Autopilot MVP

**Prevailing-Wage & Certified Payroll Automation Platform**

A production-ready MVP that automates the generation and filing of certified payrolls (WH-347) for public-works subcontractors with audit-grade validation and weekly e-filing to common portals.

## 🎯 Goals

- **Zero-touch weekly filings**: Ingest payroll/time data, map crafts/classes to wage determinations, validate compliance, generate forms (PDF) and portal files (XML/CSV), e-file automatically, and track acceptance.
- **Human-in-the-loop**: Only required for new projects/mappings or exceptions.
- **Immutable audit trail**: Complete compliance documentation and tracking.

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- Docker & Docker Compose
- Git

### Local Development Setup

1. **Clone and install dependencies**
   ```bash
   git clone <repository-url>
   cd PayrollAutopilot
   npm install
   ```

2. **Start database services**
   ```bash
   npm run docker:up
   ```

3. **Set up database**
   ```bash
   npm run db:generate
   npm run db:push
   npm run db:seed
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Visit the application**
   - Open http://localhost:3000
   - Explore the demo data with intentional violations

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run specific test suite
npm test __tests__/rules/
npm test __tests__/adapters/
```

## 📋 Features Overview

### Core Components

1. **Dashboard** - Overview of filings, exceptions, and project status
2. **Projects** - Manage prevailing wage projects and track compliance  
3. **Validation Engine** - Real-time compliance checking with detailed violation reports
4. **E-Filing System** - Automated submission to multiple portals
5. **Audit Trail** - Immutable logging and evidence packaging

### Mock Integrations

- **Payroll Systems**: QuickBooks Time, ADP, Gusto, Paychex, Rippling, Raken, Procore
- **Filing Portals**: LCPtracker, eComply, CA DIR, Email
- **Document Processing**: AI-powered wage determination parsing

## 🏗️ Architecture

### Stack
- **Frontend**: Next.js 14 (App Router) + React + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes + Fastify for jobs
- **Database**: PostgreSQL + Prisma ORM
- **Jobs**: Redis + BullMQ  
- **Validation**: Zod schemas
- **Testing**: Jest + Testing Library

### Key Modules

```
lib/
├── rules/           # Validation engine with pluggable rules
├── adapters/        # Portal submission adapters  
├── filing/          # PDF/XML generation
├── integrations/    # Payroll system connectors (mocked)
├── schemas.ts       # Zod validation schemas
└── db.ts           # Database client
```

## 🔧 Configuration

### Environment Variables

Copy `.env.local` and configure:

```bash
DATABASE_URL="postgresql://postgres:password@localhost:5432/payroll_autopilot"
REDIS_URL="redis://localhost:6379"
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
KMS_KEY_ID="mock-kms-key"
```

### Database Schema

The application uses Prisma with PostgreSQL. Key models:

- **Organization** - Company information and FEIN
- **Project** - Public works projects with agency and portal info
- **WageDetermination** - Parsed wage rates and classifications  
- **Employee** - Worker information with EEO categories and apprentice status
- **TimeEntry** - Hours worked by date, project, and classification
- **Mapping** - Links payroll codes to official craft/class combinations
- **ValidationRun** - Compliance check results
- **Filing** - Generated documents and submission status
- **AuditLog** - Tamper-evident activity logging

## 🧪 Demo Data

The seed script creates a realistic scenario with intentional violations:

### Sample Project: "Highway 101 Expansion"
- **Agency**: Caltrans District 4
- **Portal**: LCPtracker  
- **Employees**: 6 workers (4 journeymen, 2 apprentices)
- **Week**: January 15-21, 2024

### Intentional Violations (for demo)
1. **Rate Shortfall**: John Smith (Laborer) paid below prevailing wage
2. **Apprentice Ratio**: 2 carpenter apprentices vs 1 journeyman (exceeds 1:3 ratio)
3. **Overtime Issues**: Incorrect overtime calculation for Jane Doe

### Test the Flow
1. Go to **Validate** page
2. Select "Highway 101 Expansion" project  
3. Choose week of "2024-01-15"
4. Click "Run Validation" 
5. Review violations and suggested fixes
6. Use "Apply Fix" buttons to resolve issues
7. Re-run validation to see clean results
8. Generate filing and test e-filing to different portals

## 🔐 Security Features

- **Field-level encryption** for SSN last 4 digits and home ZIP codes
- **RBAC** with 4 roles: ORG_ADMIN, COMPLIANCE_MANAGER, PROJECT_MANAGER, AUDITOR
- **Signed URLs** for artifact downloads  
- **Audit logging** with cryptographic signatures
- **Input validation** with Zod schemas on all API endpoints

## 🎮 API Examples

### Create Project
```bash
POST /api/projects
{
  "name": "New Bridge Project",
  "agency": "City of San Francisco", 
  "portal": "eComply",
  "startDate": "2024-02-01T00:00:00Z"
}
```

### Run Validation
```bash
POST /api/validate
{
  "projectId": "project-123",
  "weekStart": "2024-01-15T00:00:00Z"
}
```

### Generate Filing
```bash
POST /api/filings/generate
{
  "projectId": "project-123", 
  "weekStart": "2024-01-15T00:00:00Z"
}
```

### Submit to Portal
```bash
POST /api/filings/efile
{
  "filingId": "filing-456",
  "adapter": "lcpTracker"
}
```

## 🧮 Rules Engine

### Built-in Rules

1. **Rate Compliance Rule**
   - Validates base + fringe rates meet wage determination minimums
   - Applies apprentice rate multipliers
   - Suggests fringe cash make-up for shortfalls

2. **Apprentice Ratio Rule**  
   - Enforces maximum apprentice-to-journeyman ratios per craft
   - Checks daily and weekly compliance
   - Detects apprentices working without supervision

3. **Overtime Calculation Rule**
   - Validates daily overtime (8+ hours) and double-time (12+ hours) 
   - Checks weekly overtime (40+ hours)
   - Verifies correct rate multipliers (1.5x OT, 2x DT)

### Adding Custom Rules

Implement the `Rule` interface:

```typescript
import { Rule, ValidationContext, Violation } from '@/lib/rules/types'

export class CustomRule implements Rule {
  name = 'custom-rule'
  description = 'Custom validation logic'

  async validate(context: ValidationContext): Promise<Violation[]> {
    // Your validation logic here
    return violations
  }
}
```

## 🔌 Portal Adapters

### Mock Implementations

- **LCPtracker**: 80% success rate, fast responses
- **eComply**: 75% success, 15% pending review, strict validation  
- **CA DIR**: 95% success but slower, CA-specific requirements
- **Email**: 99% success, fastest delivery

### Adding New Adapters

Implement the `PortalAdapter` interface:

```typescript
import { PortalAdapter, SubmissionResult, FilingBundle } from '@/lib/adapters/types'

export class CustomPortalAdapter implements PortalAdapter {
  name = 'customPortal'

  async submit(bundle: FilingBundle): Promise<SubmissionResult> {
    // Portal-specific submission logic
  }

  async checkStatus(submissionId: string): Promise<SubmissionResult> {
    // Status checking logic  
  }
}
```

## 📊 Development Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run start           # Start production server

# Database  
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema to database
npm run db:seed         # Seed with demo data

# Testing
npm test               # Run all tests
npm run test:watch     # Watch mode
npm run lint           # Run linter

# Docker
npm run docker:up      # Start PostgreSQL + Redis
npm run docker:down    # Stop services
```

## 🚧 Production Considerations

### What's Mock vs Real

**Mock/Demo Components:**
- Payroll system integrations (QuickBooks, ADP, etc.)
- AI document parsing (returns hardcoded wage determinations)
- Portal submissions (simulated responses)
- Rate calculations (uses hardcoded values)
- KMS encryption (mock implementation)

**Production-Ready Components:**
- Database schema and migrations
- API validation and error handling
- Rules engine architecture  
- Audit logging framework
- Frontend UI components
- Authentication/RBAC structure
- Test coverage

### Next Steps for Production

1. **Replace Mock Integrations**
   - Implement real payroll system APIs
   - Add actual document parsing (OCR + LLM)
   - Connect to real portal endpoints
   - Integrate with real KMS/encryption

2. **Enhanced Security**
   - Implement proper authentication (NextAuth with SAML/OIDC)
   - Add rate limiting and DDoS protection
   - Set up WAF and monitoring
   - Implement backup and disaster recovery

3. **Scalability**  
   - Add horizontal scaling with load balancers
   - Implement caching layers (Redis)
   - Set up CDN for static assets
   - Add background job processing

4. **Compliance**
   - SOC 2 Type II certification
   - GDPR/CCPA compliance features
   - Penetration testing
   - Compliance monitoring dashboards

## 📞 Support & Contributing

### Getting Help
- Check the [Issues](../../issues) for common problems
- Review API documentation in `/docs`
- Run the demo data to understand the workflow

### Contributing
1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality  
4. Ensure all tests pass
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

---

**Built with ❤️ for the construction industry**

*Automating compliance so you can focus on building.*