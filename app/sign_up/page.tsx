'use client'

import { supabase } from '@/app/_libs/supabase'

// フォーム管理用のライブラリ【追加】
import { useForm } from 'react-hook-form'

// ユーザー登録フォームの型定義【追加】
type SignUpFormValues = {
  email: string
  password: string
}

export default function Page() {
  // reset()は、登録済みの入力内容を残さない
  // 入力欄にパスワードを残さない
  // 送信が終わったことを画面上でも分かりやすくするために設けている
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<SignUpFormValues>({
    // フォームの初期値
    defaultValues: {
      email: '',
      password: '',
    },
  })

  // ユーザー登録処理【変更】
  const onSubmit = async (data: SignUpFormValues) => {
    // 入力値を分割代入で取り出す
    const { email, password } = data

    try {
      // Supabaseにユーザー登録リクエストを送信する
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: 'http://localhost:3000/sign_in',
        },
      })

      // 登録に失敗した場合　早期returnで処理を終了する
      if (error) {
        alert('登録に失敗しました')
        return
      }

      // フォームを初期値に戻す【変更】
      reset()

      alert('確認メールを送信しました。')
    } catch {
      // 予期しない通信エラーなどへの対応
      alert('登録に失敗しました')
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

          {/* 入力欄をRHFに登録する【変更】 */}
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

          {/* 入力欄をRHFに登録する【変更】 */}
          <input
            type="password"
            id="password"
            placeholder="••••••••"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
            autoComplete="new-password"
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
            {isSubmitting ? '登録中...' : '登録'}
          </button>
        </div>
      </form>
    </div>
  )
}