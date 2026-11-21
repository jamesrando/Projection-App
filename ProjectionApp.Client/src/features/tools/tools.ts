export interface OtherTool {
  id: string
  path: string
  title: string
  description: string
}

export const OTHER_TOOLS: OtherTool[] = [
  {
    id: 'take-home',
    path: '/tools/take-home',
    title: 'Take-home pay',
    description:
      'Estimate UK net income after tax and National Insurance, plus a recommended 50/30/20 budget split.',
  },
]
