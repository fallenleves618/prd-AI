'use client'

import React from 'react'
import { cn } from '@/shared/lib/utils'
import {
  File,
  FileUp,
  MessageSquare,
  Upload,
  UserCircle,
  X,
} from 'lucide-react'
import type {
  MeetingInputMode,
  UploadedFileItem,
} from './types'

interface InputModeToggleProps {
  inputMode: MeetingInputMode
  options: Array<{
    id: MeetingInputMode
    label: string
    icon: React.ElementType
  }>
  onChange: (mode: MeetingInputMode) => void
}

export function InputModeToggle({ inputMode, options, onChange }: InputModeToggleProps) {
  return (
    <div className="flex gap-2">
      {options.map(mode => (
        <button
          key={mode.id}
          onClick={() => onChange(mode.id)}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all',
            inputMode === mode.id
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
              : 'bg-zinc-800/50 text-zinc-500 hover:bg-zinc-800'
          )}
        >
          <mode.icon className="h-3.5 w-3.5" />
          {mode.label}
        </button>
      ))}
    </div>
  )
}

interface MeetingTextInputProps {
  value: string
  onChange: (value: string) => void
}

export function MeetingTextInput({ value, onChange }: MeetingTextInputProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <div className="flex items-center gap-2 mb-3">
        <MessageSquare className="h-4 w-4 text-emerald-400" />
        <h3 className="text-sm font-semibold text-zinc-200">会议纪要文字稿</h3>
        <span className="text-[10px] text-zinc-500 ml-2">自动识别 PM / DEV 角色对话</span>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={7}
        placeholder={`PM: 关于 FEs 的 biz_type，确认使用 biz_type=5\nDEV: 收到，那 Addendum_Scenario 呢？\nPM: Addendum_Scenario=4 是固定值，不用动态传入\nDEV: OK。还有一个新发现的问题，MX 地区的 KYC 流程...\nPM: 这个先记下来，后面再确认`}
        className="w-full rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/50 transition-all resize-none font-mono leading-relaxed"
      />
    </div>
  )
}

interface UploadInputProps {
  uploadedFiles: UploadedFileItem[]
  isDragOver: boolean
  fileInputRef: React.RefObject<HTMLInputElement | null>
  onDragOver: () => void
  onDragLeave: () => void
  onDrop: (files: FileList | null) => void
  onFileSelect: (files: FileList | null) => void
  onRemoveFile: (index: number) => void
}

export function UploadInput({
  uploadedFiles,
  isDragOver,
  fileInputRef,
  onDragOver,
  onDragLeave,
  onDrop,
  onFileSelect,
  onRemoveFile,
}: UploadInputProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <div className="flex items-center gap-2 mb-3">
        <FileUp className="h-4 w-4 text-emerald-400" />
        <h3 className="text-sm font-semibold text-zinc-200">上传会议纪要文件</h3>
        <span className="text-[10px] text-zinc-500 ml-2">支持 .txt / .md / .doc / .docx / .pdf</span>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault()
          onDragOver()
        }}
        onDragLeave={onDragLeave}
        onDrop={(event) => {
          event.preventDefault()
          onDrop(event.dataTransfer.files)
        }}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          'border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all',
          isDragOver
            ? 'border-emerald-400/50 bg-emerald-500/10'
            : 'border-zinc-700/50 hover:border-zinc-600 hover:bg-zinc-800/30'
        )}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".txt,.md,.doc,.docx,.pdf,.rtf"
          className="hidden"
          aria-label="上传会议纪要文件"
          onChange={(event) => onFileSelect(event.target.files)}
        />
        <Upload className={cn(
          'h-8 w-8 mx-auto mb-2 transition-colors',
          isDragOver ? 'text-emerald-400' : 'text-zinc-600'
        )} />
        <p className="text-sm text-zinc-400 mb-1">
          {isDragOver ? '松开以上传文件' : '点击选择文件或拖拽至此处'}
        </p>
        <p className="text-[11px] text-zinc-600">支持批量上传多个文件</p>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {uploadedFiles.map((file, index) => (
            <div key={index} className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-800/40 group/file hover:bg-zinc-800/60 transition-colors">
              <File className="h-4 w-4 text-emerald-400/60 flex-shrink-0" />
              <span className="text-xs text-zinc-200 flex-1 truncate">{file.name}</span>
              <span className="text-[10px] text-zinc-600 flex-shrink-0">{file.size}</span>
              <button
                onClick={(event) => {
                  event.stopPropagation()
                  onRemoveFile(index)
                }}
                title="移除此文件"
                className="opacity-0 group-hover/file:opacity-100 p-0.5 rounded hover:bg-zinc-700 transition-all flex-shrink-0"
              >
                <X className="h-3 w-3 text-zinc-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

interface ManualInputProps {
  value: string
  onChange: (value: string) => void
}

export function ManualInput({ value, onChange }: ManualInputProps) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5">
      <div className="flex items-center gap-2 mb-3">
        <UserCircle className="h-4 w-4 text-emerald-400" />
        <h3 className="text-sm font-semibold text-zinc-200">手工输入结论</h3>
        <span className="text-[10px] text-zinc-500 ml-2">格式：「4.2-Q1 已确认：biz_type=5」</span>
      </div>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        placeholder="直接输入已确认的结论，每行一条..."
        className="w-full rounded-lg bg-zinc-800/80 border border-zinc-700/50 px-4 py-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 transition-all resize-none"
      />
    </div>
  )
}
