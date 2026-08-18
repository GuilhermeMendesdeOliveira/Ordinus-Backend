import { env } from '../../config/env.js';
import { logger } from './logger.js';

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

// Template definitions
const templates: Record<string, (data: Record<string, string>) => EmailTemplate> = {
  'welcome-client': (data) => ({
    subject: `Bem-vindo ao Ordinus - ${data.clientName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4A1221;">Bem-vindo ao Ordinus</h2>
        <p>Olá <strong>${data.clientName}</strong>,</p>
        <p>Sua conta foi criada com sucesso! Agora você pode acessar o portal do cliente para:</p>
        <ul>
          <li>Acompanhar seus processos</li>
          <li>Visualizar e assinar contratos</li>
          <li>Receber notificações do escritório</li>
        </ul>
        <p>Acesse o portal em: <a href="${data.portalUrl}">${data.portalUrl}</a></p>
        <p>Atenciosamente,<br>${data.lawFirmName}</p>
      </div>
    `,
    text: `Bem-vindo ao Ordinus, ${data.clientName}! Acesse o portal em: ${data.portalUrl}`,
  }),

  'contract-ready': (data) => ({
    subject: `Novo contrato disponível - ${data.clientName}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4A1221;">Novo contrato disponível</h2>
        <p>Olá <strong>${data.clientName}</strong>,</p>
        <p>Um novo contrato de honorários foi disponibilizado para sua análise e assinatura.</p>
        <p><strong>Contrato:</strong> ${data.contractId}</p>
        <p>Acesse o portal para visualizar e assinar: <a href="${data.portalUrl}/contratos/${data.contractId}">${data.portalUrl}/contratos</a></p>
        <p>Atenciosamente,<br>${data.lawFirmName}</p>
      </div>
    `,
    text: `Novo contrato disponível. Acesse o portal para visualizar e assinar.`,
  }),

  'deadline-reminder': (data) => ({
    subject: `Lembrete de prazo - ${data.deadlineTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4A1221;">Lembrete de prazo</h2>
        <p>Olá <strong>${data.userName}</strong>,</p>
        <p>O prazo abaixo está se aproximando:</p>
        <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
          <p><strong>Título:</strong> ${data.deadlineTitle}</p>
          <p><strong>Processo:</strong> ${data.processNumber}</p>
          <p><strong>Data limite:</strong> ${data.dueDate}</p>
          <p><strong>Dias restantes:</strong> ${data.daysRemaining}</p>
        </div>
        <p>Atenciosamente,<br>Sistema Ordinus</p>
      </div>
    `,
    text: `Prazo se aproximando: ${data.deadlineTitle} - Processo: ${data.processNumber} - Data: ${data.dueDate}`,
  }),

  'deadline-overdue': (data) => ({
    subject: `⚠️ Prazo vencido - ${data.deadlineTitle}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Prazo vencido</h2>
        <p>Olá <strong>${data.userName}</strong>,</p>
        <p><strong>ATENÇÃO:</strong> O prazo abaixo está vencido!</p>
        <div style="background: #fef2f2; border: 1px solid #fecaca; padding: 15px; border-radius: 8px; margin: 15px 0;">
          <p><strong>Título:</strong> ${data.deadlineTitle}</p>
          <p><strong>Processo:</strong> ${data.processNumber}</p>
          <p><strong>Data limite:</strong> ${data.dueDate}</p>
          <p><strong>Dias em atraso:</strong> ${data.daysOverdue}</p>
        </div>
        <p>Atenciosamente,<br>Sistema Ordinus</p>
      </div>
    `,
    text: `PRAZO VENCIDO: ${data.deadlineTitle} - Processo: ${data.processNumber} - ${data.daysOverdue} dias em atraso`,
  }),

  'process-update': (data) => ({
    subject: `Atualização no processo ${data.processNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4A1221;">Atualização processual</h2>
        <p>Olá <strong>${data.clientName}</strong>,</p>
        <p>Seu processo teve uma nova movimentação:</p>
        <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin: 15px 0;">
          <p><strong>Processo:</strong> ${data.processNumber}</p>
          <p><strong>Movimentação:</strong> ${data.movementTitle}</p>
          <p><strong>Data:</strong> ${data.movementDate}</p>
        </div>
        <p>Acesse o portal para mais detalhes: <a href="${data.portalUrl}/processos">${data.portalUrl}/processos</a></p>
        <p>Atenciosamente,<br>${data.lawFirmName}</p>
      </div>
    `,
    text: `Atualização no processo ${data.processNumber}: ${data.movementTitle}`,
  }),
};

class EmailService {
  private provider: 'sendgrid' | 'resend';

  constructor() {
    this.provider = env.EMAIL_PROVIDER;
  }

  async send(options: EmailOptions): Promise<boolean> {
    try {
      if (this.provider === 'sendgrid') {
        return await this.sendWithSendGrid(options);
      } else {
        return await this.sendWithResend(options);
      }
    } catch (error) {
      logger.error({ error, to: options.to, subject: options.subject }, 'Failed to send email');
      return false;
    }
  }

  async sendTemplate(templateName: string, to: string, data: Record<string, string>): Promise<boolean> {
    const templateFn = templates[templateName];

    if (!templateFn) {
      logger.error({ templateName }, 'Email template not found');
      return false;
    }

    const template = templateFn(data);

    return this.send({
      to,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }

  private async sendWithSendGrid(options: EmailOptions): Promise<boolean> {
    if (!env.SENDGRID_API_KEY) {
      logger.warn('SendGrid API key not configured');
      return false;
    }

    try {
      const sgMail = await import('@sendgrid/mail');
      sgMail.default.setApiKey(env.SENDGRID_API_KEY);

      await sgMail.default.send({
        to: options.to,
        from: env.EMAIL_FROM,
        subject: options.subject,
        html: options.html,
        text: options.text,
      });

      logger.info({ to: options.to, subject: options.subject }, 'Email sent via SendGrid');
      return true;
    } catch (error) {
      logger.error({ error }, 'SendGrid send failed');
      return false;
    }
  }

  private async sendWithResend(options: EmailOptions): Promise<boolean> {
    if (!env.RESEND_API_KEY) {
      logger.warn('Resend API key not configured');
      return false;
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: env.EMAIL_FROM,
          to: [options.to],
          subject: options.subject,
          html: options.html,
          text: options.text,
        }),
      });

      if (!response.ok) {
        throw new Error(`Resend API error: ${response.status}`);
      }

      logger.info({ to: options.to, subject: options.subject }, 'Email sent via Resend');
      return true;
    } catch (error) {
      logger.error({ error }, 'Resend send failed');
      return false;
    }
  }
}

export const emailService = new EmailService();
