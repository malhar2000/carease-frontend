// Type Imports
import type { VerticalMenuDataType } from '@/types/menuTypes'

const verticalMenuData = (): VerticalMenuDataType[] => {
  // Check if user is a shop owner
  const userStr = typeof window !== 'undefined' ? localStorage.getItem('user') : null
  const user = userStr ? JSON.parse(userStr) : null
  const isShopOwner = user?.role === 'shop_owner'

  const menuItems: VerticalMenuDataType[] = [
    {
      label: 'Dashboard',
      href: '/home',
      icon: 'tabler-smart-home'
    }
  ]

  // Add shop management for shop owners
  if (isShopOwner) {
    const hasShop = user?.shop_id
    
    if (hasShop) {
      menuItems.push({
        label: 'My Shop',
        icon: 'tabler-building-store',
        children: [
          {
            label: 'Shop Dashboard',
            href: '/my-shop',
            icon: 'tabler-dashboard'
          },
          {
            label: 'Services',
            href: '/my-shop/services',
            icon: 'tabler-tools'
          },
          {
            label: 'Employees',
            href: '/my-shop/employees',
            icon: 'tabler-users'
          }
        ]
      })
    } else {
      // If shop owner doesn't have a shop yet, show create shop option
      menuItems.push({
        label: 'Create Shop',
        href: '/shops/create',
        icon: 'tabler-building-store'
      })
    }
  }

  // Add vehicle management for regular users
  if (!isShopOwner) {
    menuItems.push({
      label: 'Vehicles',
      icon: 'tabler-car',
      children: [
        {
          label: 'My Vehicles',
          href: '/vehicles',
          icon: 'tabler-list'
        },
        {
          label: 'Add Vehicle',
          href: '/vehicles/add',
          icon: 'tabler-plus'
        }
      ]
    })
  }

  // Add service requests for regular users
  if (!isShopOwner) {
    menuItems.push({
      label: 'Service Requests',
      icon: 'tabler-tool',
      children: [
        {
          label: 'All Requests',
          href: '/service-requests',
          icon: 'tabler-list'
        },
        {
          label: 'New Request',
          href: '/service-requests/new',
          icon: 'tabler-plus'
        }
      ]
    })
  }

  // Add quotations
  menuItems.push({
    label: 'Quotations',
    href: '/quotations',
    icon: 'tabler-file-invoice'
  })

  // Add shops directory
  menuItems.push({
    label: 'Shops',
    href: '/shops',
    icon: 'tabler-building-store'
  })

  return menuItems
}

export default verticalMenuData
