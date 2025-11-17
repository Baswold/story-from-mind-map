import type { FlowchartData } from '../types';

/**
 * Export service for handling various export formats
 */
class ExportService {
  /**
   * Export story as a text file
   */
  exportStoryAsText(story: string, filename: string = 'story.txt'): void {
    const blob = new Blob([story], { type: 'text/plain;charset=utf-8' });
    this.downloadBlob(blob, filename);
  }

  /**
   * Export story as a markdown file
   */
  exportStoryAsMarkdown(story: string, title?: string, filename: string = 'story.md'): void {
    const markdown = title ? `# ${title}\n\n${story}` : story;
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    this.downloadBlob(blob, filename);
  }

  /**
   * Export flowchart data as JSON
   */
  exportFlowchartAsJSON(flowchart: FlowchartData, filename: string = 'flowchart.json'): void {
    const json = JSON.stringify(flowchart, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    this.downloadBlob(blob, filename);
  }

  /**
   * Export flowchart as Mermaid diagram
   */
  exportFlowchartAsMermaid(flowchart: FlowchartData, filename: string = 'flowchart.mmd'): void {
    let mermaid = 'graph TD\n';

    // Add nodes
    flowchart.nodes.forEach((node) => {
      const shape = this.getMermaidShape(node.type);
      const label = node.label.replace(/"/g, '\\"');
      mermaid += `  ${node.id}${shape[0]}"${label}"${shape[1]}\n`;
    });

    // Add edges
    flowchart.edges.forEach((edge) => {
      const label = edge.label || edge.type;
      mermaid += `  ${edge.source} -->|${label}| ${edge.target}\n`;
    });

    // Add styling
    mermaid += '\n  classDef character fill:#fef3c7\n';
    mermaid += '  classDef moment fill:#dbeafe\n';
    mermaid += '  classDef conflict fill:#fee2e2\n';
    mermaid += '  classDef theme fill:#d1fae5\n';

    flowchart.nodes.forEach((node) => {
      mermaid += `  class ${node.id} ${node.type}\n`;
    });

    const blob = new Blob([mermaid], { type: 'text/plain;charset=utf-8' });
    this.downloadBlob(blob, filename);
  }

  /**
   * Get Mermaid shape for node type
   */
  private getMermaidShape(type: string): [string, string] {
    const shapes: Record<string, [string, string]> = {
      character: ['([', '])'],
      moment: ['[', ']'],
      conflict: ['{{', '}}'],
      theme: ['>', ']'],
      relationship: ['(', ')'],
      backstory: ['[[', ']]'],
    };
    return shapes[type] || ['[', ']'];
  }

  /**
   * Export flowchart as an image
   * This requires the flowchart element to be rendered
   */
  async exportFlowchartAsImage(
    element: HTMLElement,
    filename: string = 'flowchart.png'
  ): Promise<void> {
    try {
      // Dynamically import html-to-image to avoid bundling it if not needed
      const { toPng } = await import('html-to-image');

      const dataUrl = await toPng(element, {
        backgroundColor: '#ffffff',
        quality: 0.95,
        pixelRatio: 2,
      });

      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to export flowchart as image:', error);
      throw new Error('Failed to export flowchart as image. Please try again.');
    }
  }

  /**
   * Export flowchart as SVG
   */
  async exportFlowchartAsSVG(
    element: HTMLElement,
    filename: string = 'flowchart.svg'
  ): Promise<void> {
    try {
      const { toSvg } = await import('html-to-image');

      const dataUrl = await toSvg(element, {
        backgroundColor: '#ffffff',
      });

      const link = document.createElement('a');
      link.download = filename;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('Failed to export flowchart as SVG:', error);
      throw new Error('Failed to export flowchart as SVG. Please try again.');
    }
  }

  /**
   * Helper to download a blob
   */
  private downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /**
   * Import flowchart from JSON file
   */
  async importFlowchartFromJSON(file: File): Promise<FlowchartData> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        try {
          const json = e.target?.result as string;
          const data = JSON.parse(json);

          // Validate structure
          if (!data.nodes || !Array.isArray(data.nodes)) {
            throw new Error('Invalid flowchart format: missing nodes array');
          }
          if (!data.edges || !Array.isArray(data.edges)) {
            throw new Error('Invalid flowchart format: missing edges array');
          }

          resolve(data as FlowchartData);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }

  /**
   * Import story from text file
   */
  async importStoryFromFile(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (e) => {
        const text = e.target?.result as string;
        resolve(text);
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  }
}

export const exportService = new ExportService();
