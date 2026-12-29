import { useEffect } from 'react';
import type { CaseStudy, SelectCaseStudy } from '../types';

interface WebMCPTool {
  name: string;
  description: string;
  inputSchema?: Record<string, unknown>;
  execute: (input?: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface ModelContextLike {
  registerTool?: (tool: WebMCPTool) => (() => void) | void;
}

interface UseWebMCPOptions {
  caseStudies: CaseStudy[];
  onNavigate: (page: 'home' | 'about') => void;
  onSelectCaseStudy: SelectCaseStudy;
  onOpenChat: () => void;
}

export const useWebMCP = ({
  caseStudies,
  onNavigate,
  onSelectCaseStudy,
  onOpenChat,
}: UseWebMCPOptions) => {
  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const modelContext = (navigator as Navigator & { modelContext?: ModelContextLike }).modelContext;
    if (!modelContext || typeof modelContext.registerTool !== 'function') return;

    const cleanups: Array<() => void> = [];
    const register = (tool: WebMCPTool) => {
      try {
        const result = modelContext.registerTool?.(tool);
        if (typeof result === 'function') cleanups.push(result);
      } catch {
        // Ignore duplicate registrations or experimental browser API differences.
      }
    };

    register({
      name: 'navigateToSection',
      description: 'Navigate to a portfolio page (home or about) or jump to a homepage section (#overview, #projects, #comparison, #faq, #contact).',
      inputSchema: {
        type: 'object',
        properties: {
          target: {
            type: 'string',
            enum: ['home', 'about', 'overview', 'projects', 'comparison', 'faq', 'contact'],
            description: 'The page or section identifier to open.',
          },
        },
        required: ['target'],
      },
      execute: (input) => {
        const target = String(input?.target ?? 'home');
        if (target === 'about') {
          onNavigate('about');
          return { navigated: '/about' };
        }
        onNavigate('home');
        if (target !== 'home') {
          window.setTimeout(() => {
            document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
          }, 50);
          return { navigated: `/#${target}` };
        }
        return { navigated: '/' };
      },
    });

    register({
      name: 'listCaseStudies',
      description: 'Return summaries of Roushan Kumar’s UX/UI case studies or open one by id.',
      inputSchema: {
        type: 'object',
        properties: {
          openId: {
            type: 'string',
            description: 'Optional case study id to navigate to.',
          },
        },
      },
      execute: (input) => {
        const openId = input?.openId ? String(input.openId) : '';
        if (openId) {
          const match = caseStudies.find((study) => study.id === openId);
          if (match) {
            onSelectCaseStudy(match);
            return { opened: `/case-studies/${match.id}`, title: match.title };
          }
          return { error: `Unknown case study id: ${openId}` };
        }
        return {
          caseStudies: caseStudies.map((study) => ({
            id: study.id,
            title: study.title,
            category: study.category,
            summary: study.subtitle,
            url: `https://www.roushan.in/case-studies/${study.id}`,
          })),
        };
      },
    });

    register({
      name: 'openContactChat',
      description: 'Open the portfolio contact chat dialog to ask questions or send an inquiry to Roushan Kumar.',
      execute: () => {
        onOpenChat();
        return { status: 'opened' };
      },
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [caseStudies, onNavigate, onOpenChat, onSelectCaseStudy]);
};
