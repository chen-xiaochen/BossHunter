import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { JobsTable } from './JobsTable'
import type { Job } from '@/hooks/useDashboard'

function job(overrides: Partial<Job>): Job {
  return {
    id: 'job-1',
    title: '前端工程师',
    company: '测试&科技',
    salary: '20-30K',
    city: '上海',
    experience: '3-5年',
    jd: 'JD 内容',
    score: 90,
    score_reason: '匹配度高',
    greeting: '你好',
    status: 'ready',
    hr_name: '张女士',
    hr_title: '招聘者',
    hr_active: '本周活跃',
    company_size: '100-499人',
    company_industry: '互联网',
    url: 'https://example.com/job/1',
    created_at: '2026-12-26 08:00:00',
    ...overrides,
  } as Job
}

function renderTable(jobs: Job[]) {
  render(
    <JobsTable
      jobs={jobs}
      page={0}
      pageSize={20}
      total={jobs.length}
      onPageChange={() => {}}
      selectedIds={[]}
      onToggleSelected={() => {}}
      sortBy="created_at"
      sortOrder="desc"
      onSortChange={() => {}}
    />,
  )
}

describe('JobsTable 检索公司口碑深链', () => {
  const openMock = vi.fn()

  beforeEach(() => {
    openMock.mockReset()
    vi.stubGlobal('open', openMock)
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('展开详情后渲染按钮，点击用「公司名 避雷」打开小红书搜索', () => {
    renderTable([job({})])
    expect(screen.queryByText('检索公司口碑')).toBeNull()
    fireEvent.click(screen.getByText('前端工程师'))
    const button = screen.getByRole('button', { name: '检索公司口碑' })
    expect(button.getAttribute('title')).toBe('在小红书搜索该公司的口碑与评价')
    fireEvent.click(button)
    expect(openMock).toHaveBeenCalledTimes(1)
    expect(openMock).toHaveBeenCalledWith(
      'https://www.xiaohongshu.com/search_result?keyword=' + encodeURIComponent('测试&科技 避雷'),
      '_blank',
      'noopener',
    )
  })

  it('公司名为空时展开详情不渲染按钮', () => {
    renderTable([job({ company: '' })])
    fireEvent.click(screen.getByText('前端工程师'))
    expect(screen.queryByText('检索公司口碑')).toBeNull()
    expect(openMock).not.toHaveBeenCalled()
  })
})
