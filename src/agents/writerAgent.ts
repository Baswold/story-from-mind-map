import { aiService } from '../services/aiService';
import { ragService } from '../services/ragService';
import type { AIConfig, FlowchartData } from '../types';

const SYSTEM_PROMPT = `You are a Writer Agent specialized in rewriting stories based on flowchart specifications.

Your task is to rewrite a story to match the given flowchart structure, maintaining:
- Narrative flow and coherence
- Character consistency
- Writing style similar to the original
- All plot points and relationships shown in the flowchart

The rewrite should feel natural and professionally written, not mechanical or forced.`;

class WriterAgent {
  /**
   * Rewrite story based on updated flowchart
   */
  async rewriteStory(
    originalStory: string,
    flowchart: FlowchartData,
    config: AIConfig,
    onProgress?: (progress: number, currentSection?: string) => void
  ): Promise<string> {
    onProgress?.(10);

    // Chunk the original story to understand structure
    const chunks = ragService.chunkStory(originalStory, 2000, 200);

    // Extract style and tone from original
    const styleAnalysis = await this.analyzeWritingStyle(originalStory, config);
    onProgress?.(20);

    // Create a detailed outline from flowchart
    const outline = this.createOutlineFromFlowchart(flowchart);
    onProgress?.(30);

    // For short stories, rewrite in one go
    if (chunks.length <= 2) {
      const rewritten = await this.rewriteSection(
        originalStory,
        outline,
        styleAnalysis,
        config,
        0,
        1
      );
      onProgress?.(100);
      return rewritten;
    }

    // For longer stories, rewrite section by section
    const sections: string[] = [];
    const numSections = Math.min(chunks.length, 10); // Process up to 10 sections

    for (let i = 0; i < numSections; i++) {
      const sectionIndex = Math.floor((i / numSections) * chunks.length);
      const sectionChunk = chunks[sectionIndex];

      onProgress?.(30 + ((i / numSections) * 60), `Section ${i + 1}/${numSections}`);

      const context = i > 0 ? sections[sections.length - 1] : '';
      const rewritten = await this.rewriteSection(
        sectionChunk.content,
        outline,
        styleAnalysis,
        config,
        i,
        numSections,
        context
      );

      sections.push(rewritten);
    }

    onProgress?.(95);

    // Merge sections with smooth transitions
    const merged = await this.mergeSections(sections, styleAnalysis, config);
    onProgress?.(100);

    return merged;
  }

  /**
   * Analyze the writing style of the original story
   */
  private async analyzeWritingStyle(story: string, config: AIConfig): Promise<string> {
    const sample = ragService.extractSummary(story, 1000);

    const response = await aiService.sendMessage(
      config,
      [
        {
          role: 'user',
          content: `Analyze the writing style of this story sample. Describe:
- Point of view (1st, 2nd, 3rd person)
- Tone (serious, humorous, dark, light, etc.)
- Pacing (fast, slow, varied)
- Descriptiveness (sparse, detailed, moderate)
- Dialogue style
- Any unique stylistic elements

Sample:
${sample}

Provide a concise style guide for mimicking this writing.`,
        },
      ],
      SYSTEM_PROMPT
    );

    return response.content;
  }

  /**
   * Create a narrative outline from flowchart
   */
  private createOutlineFromFlowchart(flowchart: FlowchartData): string {
    const { nodes, edges } = flowchart;

    let outline = '# Story Outline\n\n';

    // Characters
    const characters = nodes.filter((n) => n.type === 'character');
    if (characters.length > 0) {
      outline += '## Characters:\n';
      characters.forEach((c) => {
        outline += `- ${c.label}: ${c.description}\n`;
      });
      outline += '\n';
    }

    // Key moments/plot points
    const moments = nodes.filter((n) => n.type === 'moment');
    if (moments.length > 0) {
      outline += '## Plot Points:\n';
      moments.forEach((m, idx) => {
        outline += `${idx + 1}. ${m.label}: ${m.description}\n`;
      });
      outline += '\n';
    }

    // Relationships
    const relationships = edges.filter((e) =>
      ['love', 'hate', 'friendship', 'rivalry'].includes(e.type)
    );
    if (relationships.length > 0) {
      outline += '## Relationships:\n';
      relationships.forEach((r) => {
        const source = nodes.find((n) => n.id === r.source);
        const target = nodes.find((n) => n.id === r.target);
        outline += `- ${source?.label} ${r.label || r.type} ${target?.label}\n`;
      });
      outline += '\n';
    }

    // Conflicts
    const conflicts = nodes.filter((n) => n.type === 'conflict');
    if (conflicts.length > 0) {
      outline += '## Conflicts:\n';
      conflicts.forEach((c) => {
        outline += `- ${c.label}: ${c.description}\n`;
      });
      outline += '\n';
    }

    // Themes
    const themes = nodes.filter((n) => n.type === 'theme');
    if (themes.length > 0) {
      outline += '## Themes:\n';
      themes.forEach((t) => {
        outline += `- ${t.label}: ${t.description}\n`;
      });
    }

    return outline;
  }

  /**
   * Rewrite a section of the story
   */
  private async rewriteSection(
    originalSection: string,
    outline: string,
    styleGuide: string,
    config: AIConfig,
    sectionIndex: number,
    totalSections: number,
    previousSection?: string
  ): Promise<string> {
    const prompt = `Rewrite this section of the story according to the outline and style guide.

${outline}

Style Guide:
${styleGuide}

${previousSection ? `Previous section ending:\n${previousSection.slice(-500)}\n\n` : ''}

Original section ${sectionIndex + 1}/${totalSections}:
${originalSection}

Rewrite this section to match the outline while maintaining the writing style. Ensure smooth transitions${
      previousSection ? ' from the previous section' : ''
    }.`;

    const response = await aiService.sendMessage(
      config,
      [{ role: 'user', content: prompt }],
      SYSTEM_PROMPT
    );

    return response.content;
  }

  /**
   * Merge sections with smooth transitions
   */
  private async mergeSections(
    sections: string[],
    styleGuide: string,
    config: AIConfig
  ): Promise<string> {
    if (sections.length === 1) return sections[0];

    const prompt = `Merge these story sections into a cohesive narrative with smooth transitions.

Style Guide:
${styleGuide}

Sections:
${sections.map((s, i) => `[Section ${i + 1}]\n${s}`).join('\n\n---\n\n')}

Merge these sections, ensuring:
1. Smooth transitions between sections
2. Consistent narrative flow
3. No redundant information
4. Maintained writing style throughout`;

    const response = await aiService.sendMessage(
      config,
      [{ role: 'user', content: prompt }],
      SYSTEM_PROMPT
    );

    return response.content;
  }
}

export const writerAgent = new WriterAgent();
