'use client'

import { supabase } from '@/app/_libs/supabase'
import { useRouter } from 'next/navigation'

// フォーム管理用のライブラリ【追加】
import { useForm } from 'react-hook-form'

// ログインフォームの型定義【追加】
type SignInFormValues = {
  email: string
  password: string
}

export default function Page() {
  const router = useRouter()

  // RHFで入力値とフォームの送信状態を管理する【変更】
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<SignInFormValues>({
    defaultValues: {
      email: '',
      password: '',
    },
  })

  // フォームの送信処理【変更】
  const onSubmit = async (data: SignInFormValues) => {
    // 入力値を分割代入で取り出す
    const { email, password } = data

    try {
      // Supabaseに認証リクエストを送信する
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      // 認証に失敗した場合
      if (error) {
        alert('ログインに失敗しました')
        return
      }

      // 認証成功後に管理画面へ遷移する
      router.replace('/admin/posts')
    } catch {
      // 予期しない通信エラーなどへの対応
      alert('ログインに失敗しました')
    }
  }

  return (
    <div className="flex justify-center pt-60">
      {/* RHFのhandleSubmitを使用する【変更】 */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 w-full max-w-100"
      >
        <div>
          <label
            htmlFor="email"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            メールアドレス
          </label>

          <input
            type="email"
            id="email"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
            placeholder="name@company.com"
            autoComplete="email"
            required
            {...register('email')}
            disabled={isSubmitting}
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            パスワード
          </label>

          <input
            type="password"
            id="password"
            placeholder="••••••••"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
            autoComplete="current-password"
            required
            {...register('password')}
            disabled={isSubmitting}
          />
        </div>

        <div>
          <button
            type="submit"
            className="w-full text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'ログイン中...' : 'ログイン'}
          </button>
        </div>
      </form>
    </div>
  )
}