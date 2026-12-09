import React, { useState, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, TouchableOpacity, StyleSheet, Animated, Dimensions, ScrollView } from 'react-native';
import { AuthProvider, useAuth } from './src/AuthContext';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import { UserTypeListScreen } from './src/screens/ListScreens';
import { UserTypeFormScreen } from './src/screens/FormScreens';
import { CategoryListScreen } from './src/screens/ListScreens';
import { CategoryFormScreen } from './src/screens/FormScreens';
import { UserListScreen } from './src/screens/ListScreens';
import UserFormScreen from './src/screens/UserFormScreen';
import { CustomerListScreen } from './src/screens/ListScreens';
import { CustomerFormScreen } from './src/screens/FormScreens';
import ProductListScreen from './src/screens/ProductListScreen';
import ProductFormScreen from './src/screens/ProductFormScreen';
import SaleListScreen from './src/screens/SaleListScreen';
import SaleCreateScreen from './src/screens/SaleCreateScreen';
import SaleViewScreen from './src/screens/SaleViewScreen';
import { colors } from './src/theme';

const Stack = createNativeStackNavigator();

const DRAWER_WIDTH = 280;
const menu = [
  { name: 'Dashboard', icon: '📊', screen: 'Dashboard', roles: ['admin', 'vendedor', 'empleado'] },
  { name: 'TiposUsuario', icon: '🔖', screen: 'UserTypeList', roles: ['admin'] },
  { name: 'Usuarios', icon: '👤', screen: 'UserList', roles: ['admin'] },
  { name: 'Categorías', icon: '🏷️', screen: 'CategoryList', roles: ['admin', 'vendedor'] },
  { name: 'Productos', icon: '📦', screen: 'ProductList', roles: ['admin', 'vendedor'] },
  { name: 'Clientes', icon: '👥', screen: 'CustomerList', roles: ['admin', 'vendedor'] },
  { name: 'Ventas', icon: '🛒', screen: 'SaleList', roles: ['admin', 'vendedor'] },
  { name: 'Nueva Venta', icon: '➕', screen: 'SaleCreate', roles: ['admin', 'vendedor'] },
];

function CustomDrawer({ navigation, children, currentRoute }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const slide = useRef(new Animated.Value(-DRAWER_WIDTH)).current;

  const userRoles = user?.roles || [];

  const visibleMenu = menu.filter(item =>
    item.roles.some(role => userRoles.includes(role))
  );

  const toggle = () => {
    const toValue = open ? -DRAWER_WIDTH : 0;
    Animated.timing(slide, {
      toValue,
      duration: 250,
      useNativeDriver: true,
    }).start();
    setOpen(!open);
  };

  const navigate = (screen) => {
    Animated.timing(slide, {
      toValue: -DRAWER_WIDTH,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setOpen(false));
    navigation.navigate(screen);
  };

  return (
    <View style={{ flex: 1 }}>
      {children({ toggle, currentRoute })}
      {open && (
        <TouchableOpacity activeOpacity={1} style={customStyles.overlay} onPress={toggle}>
          <Animated.View style={[customStyles.drawer, { transform: [{ translateX: slide }] }]}>
            <TouchableOpacity activeOpacity={1} onPress={() => {}}>
              <View style={customStyles.header}>
                <Text style={customStyles.headerIcon}>🏪</Text>
                <Text style={customStyles.headerTitle}>Mercería</Text>
                <Text style={customStyles.headerSub}>{user?.fullName || user?.username}</Text>
              </View>
              <ScrollView style={customStyles.menu}>
                {visibleMenu.map(item => (
                  <TouchableOpacity key={item.screen} style={customStyles.menuItem} onPress={() => navigate(item.screen)}>
                    <Text style={customStyles.menuIcon}>{item.icon}</Text>
                    <Text style={customStyles.menuText}>{item.name}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              <TouchableOpacity style={customStyles.logout} onPress={() => { toggle(); logout(); }}>
                <Text style={customStyles.logoutText}>🔓 Cerrar sesión</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          </Animated.View>
        </TouchableOpacity>
      )}
    </View>
  );
}

function ScreenWrapper({ navigation, route, component: Component, title }) {
  return (
    <CustomDrawer navigation={navigation} currentRoute={route.name}>
      {({ toggle }) => (
        <View style={{ flex: 1 }}>
          <View style={customStyles.topBar}>
            <TouchableOpacity onPress={toggle} style={customStyles.hamburger}>
              <Text style={{ fontSize: 24 }}>☰</Text>
            </TouchableOpacity>
            <Text style={customStyles.topBarTitle}>{title || route.name}</Text>
            <View style={{ width: 40 }} />
          </View>
          <ErrorBoundary>
            <Component route={route} navigation={navigation} />
          </ErrorBoundary>
        </View>
      )}
    </CustomDrawer>
  );
}

function DrawerNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard">{props => <ScreenWrapper {...props} component={DashboardScreen} title="Dashboard" />}</Stack.Screen>
      <Stack.Screen name="UserTypeList">{props => <ScreenWrapper {...props} component={UserTypeListScreen} title="Tipos de Usuario" />}</Stack.Screen>
      <Stack.Screen name="UserTypeForm">{props => <ScreenWrapper {...props} component={UserTypeFormScreen} />}</Stack.Screen>
      <Stack.Screen name="UserList">{props => <ScreenWrapper {...props} component={UserListScreen} title="Usuarios" />}</Stack.Screen>
      <Stack.Screen name="UserForm">{props => <ScreenWrapper {...props} component={UserFormScreen} />}</Stack.Screen>
      <Stack.Screen name="CategoryList">{props => <ScreenWrapper {...props} component={CategoryListScreen} title="Categorías" />}</Stack.Screen>
      <Stack.Screen name="CategoryForm">{props => <ScreenWrapper {...props} component={CategoryFormScreen} />}</Stack.Screen>
      <Stack.Screen name="ProductList">{props => <ScreenWrapper {...props} component={ProductListScreen} title="Productos" />}</Stack.Screen>
      <Stack.Screen name="ProductForm">{props => <ScreenWrapper {...props} component={ProductFormScreen} />}</Stack.Screen>
      <Stack.Screen name="CustomerList">{props => <ScreenWrapper {...props} component={CustomerListScreen} title="Clientes" />}</Stack.Screen>
      <Stack.Screen name="CustomerForm">{props => <ScreenWrapper {...props} component={CustomerFormScreen} />}</Stack.Screen>
      <Stack.Screen name="SaleList">{props => <ScreenWrapper {...props} component={SaleListScreen} title="Ventas" />}</Stack.Screen>
      <Stack.Screen name="SaleCreate">{props => <ScreenWrapper {...props} component={SaleCreateScreen} title="Nueva Venta" />}</Stack.Screen>
      <Stack.Screen name="SaleView">{props => <ScreenWrapper {...props} component={SaleViewScreen} title="Detalle de Venta" />}</Stack.Screen>
    </Stack.Navigator>
  );
}

function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Signup" component={SignupScreen} />
    </Stack.Navigator>
  );
}

function RootNavigator() {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <DrawerNavigator /> : <AuthNavigator />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </ErrorBoundary>
  );
}

const customStyles = StyleSheet.create({
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: colors.overlay, zIndex: 100,
  },
  drawer: {
    position: 'absolute', top: 0, left: 0, bottom: 0,
    width: DRAWER_WIDTH, backgroundColor: colors.drawerBackground,
  },
  header: { padding: 20, paddingTop: 50, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: colors.primarySoft },
  headerIcon: { fontSize: 40, marginBottom: 4 },
  headerTitle: { color: colors.textOnDark, fontSize: 20, fontWeight: '700' },
  headerSub: { color: colors.textOnDarkMuted, fontSize: 13, marginTop: 4 },
  menu: { maxHeight: Dimensions.get('window').height - 250 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, marginVertical: 2 },
  menuIcon: { fontSize: 18, marginRight: 12 },
  menuText: { color: colors.textOnDark, fontSize: 15, fontWeight: '500' },
  logout: { padding: 16, borderTopWidth: 1, borderTopColor: colors.primarySoft, alignItems: 'center' },
  logoutText: { color: colors.textOnDark, fontSize: 15, fontWeight: '600' },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingTop: 40, paddingBottom: 8, backgroundColor: colors.primarySoft },
  hamburger: { padding: 8, width: 40 },
  topBarTitle: { flex: 1, textAlign: 'center', color: colors.white, fontSize: 18, fontWeight: '600' },
});
